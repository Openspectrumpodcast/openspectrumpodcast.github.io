import UPCOMING_GUESTS from './data/upcoming-guests.json';
import EPISODES from './data/episodes.json';
import GALLERY_ITEMS from './data/gallery.json';
import EDITORIAL_CONTENT from './data/editorial-content.json';
import SOCIAL_LINKS from './data/social-links.json';
import { slugify } from './slug.js';

const STUDIO_ADDRESS = 'Open Spectrum Studio, 2nd Floor, above Ghosh Diagnostic Centre, Jogpur Rd, Anulia, Ranaghat, Nadia, West Bengal 741201, India';
let currentTheme = 'paper';
let pitchMode = 'guest';
let toastTimer = null;
let lightboxIndex = 0;
let scrollVelocity = 0;
let lastScrollY = window.scrollY;
let pointerX = 0.5;
let pointerActive = false;
let phase = 0;
let frequency = 432;

function applyTheme(theme, notify = false) {
  currentTheme = theme === 'noir' ? 'noir' : 'paper';
  document.documentElement.setAttribute('data-theme', currentTheme === 'noir' ? 'noir' : '');
  document.getElementById('theme-label').textContent = currentTheme === 'paper' ? 'Paper' : 'Noir';
  try {
    localStorage.setItem('open-spectrum-theme', currentTheme);
  } catch {}
  if (notify) {
    showToast(`Theme: ${currentTheme === 'paper' ? 'Warm Archival Paper' : 'Terminal Noir'}`);
  }
}

function toggleTheme() {
  applyTheme(currentTheme === 'paper' ? 'noir' : 'paper', true);
}

try {
  const savedTheme = localStorage.getItem('open-spectrum-theme');
  if (savedTheme === 'noir' || savedTheme === 'paper') applyTheme(savedTheme, false);
} catch {}

document.getElementById('theme-toggle').addEventListener('click', toggleTheme);

function initScrollChoreography() {
  const observer = new IntersectionObserver((entries, activeObserver) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        activeObserver.unobserve(entry.target);
      }
    });
  }, {
    root: null,
    rootMargin: '0px 0px -8% 0px',
    threshold: 0.1
  });

  document.querySelectorAll('.reveal-up, .rule-draw, .clip-reveal').forEach((element) => {
    observer.observe(element);
  });
}

window.addEventListener('scroll', () => {
  const currentY = window.scrollY;
  scrollVelocity = Math.min(25, Math.abs(currentY - lastScrollY));
  lastScrollY = currentY;

  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = docHeight > 0 ? (currentY / docHeight) * 100 : 0;
  document.getElementById('scroll-progress').style.width = `${progress}%`;
}, { passive: true });

const canvas = document.getElementById('spectrum-canvas');
const ctx = canvas.getContext('2d');
const canvasWrapper = document.getElementById('hero-canvas-wrapper');
const frequencyRange = document.getElementById('frequency-range');

function resizeCanvas() {
  const dpr = window.devicePixelRatio || 1;
  const rect = canvasWrapper.getBoundingClientRect();
  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function setFrequency(value) {
  frequency = Math.min(496, Math.max(410, Math.round(Number(value) * 2) / 2));
  pointerX = (frequency - 410) / 86;
  pointerActive = true;
  frequencyRange.value = frequency;
  document.getElementById('canvas-freq-readout').textContent =
    `${frequency.toFixed(1)} Hz · ${frequency === 432 ? 'Balanced' : 'Tuned'}`;
}

function setFrequencyFromCanvas(event) {
  const rect = canvasWrapper.getBoundingClientRect();
  const horizontalPosition = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
  setFrequency(410 + horizontalPosition * 86);
}

frequencyRange.addEventListener('input', (event) => {
  setFrequency(event.target.value);
});

canvasWrapper.addEventListener('pointermove', (event) => {
  if (event.pointerType === 'mouse') setFrequencyFromCanvas(event);
});

canvasWrapper.addEventListener('pointerdown', (event) => {
  if (event.pointerType !== 'mouse') setFrequencyFromCanvas(event);
});

canvasWrapper.addEventListener('pointerleave', (event) => {
  if (event.pointerType === 'mouse') pointerActive = false;
});

function getCssVar(name) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

function animateFilament() {
  const rect = canvasWrapper.getBoundingClientRect();
  const width = rect.width;
  const height = rect.height;
  const midY = height / 2;
  ctx.clearRect(0, 0, width, height);

  ctx.strokeStyle = getCssVar('--border-hairline');
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, midY);
  ctx.lineTo(width, midY);
  ctx.stroke();

  scrollVelocity *= 0.92;
  const frequencyPosition = (frequency - 410) / 86;
  const baseAmplitude = 12 + frequencyPosition * 10 + scrollVelocity * 0.6;

  ctx.beginPath();
  ctx.strokeStyle = getCssVar('--filament-2');
  ctx.lineWidth = 1;
  for (let x = 0; x <= width; x += 4) {
    const normalizedX = x / width;
    const envelope = Math.sin(normalizedX * Math.PI);
    const y = midY + Math.sin(x * 0.015 - phase * 0.8) * (baseAmplitude * 0.55) * envelope;
    if (x === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  ctx.beginPath();
  ctx.strokeStyle = getCssVar('--filament-1');
  ctx.lineWidth = 1.5;
  for (let x = 0; x <= width; x += 3) {
    const normalizedX = x / width;
    const envelope = Math.sin(normalizedX * Math.PI);
    const cursorPull = pointerActive ? Math.exp(-Math.pow((normalizedX - pointerX) * 6, 2)) * 16 : 0;
    const y = midY + Math.sin(x * 0.011 + phase) * (baseAmplitude + cursorPull) * envelope;
    if (x === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  phase += 0.014 + frequencyPosition * 0.008;
  requestAnimationFrame(animateFilament);
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[character]);
}

function safeAssetUrl(value) {
  const url = String(value || '').trim();
  if (!url) return '';
  if (/^(\/(?!\/)|https?:\/\/)/i.test(url)) return url;
  return '';
}

function renderUpcomingGuests() {
  const container = document.getElementById('upcoming-guests');
  if (UPCOMING_GUESTS.length === 0) {
    container.innerHTML = '<p class="text-sm text-secondary">New conversations will be announced here soon.</p>';
    return;
  }

  container.innerHTML = UPCOMING_GUESTS.slice(0, 3).map((guest) => {
    const initials = guest.name.split(/\s+/).slice(-2).map((part) => part[0]).join('');
    const slug = guest.slug || slugify(guest.name);
    const bio = guest.bio.length > 180 ? `${guest.bio.slice(0, 177).trimEnd()}…` : guest.bio;
    const imageSrc = safeAssetUrl(guest.image);
    const portrait = imageSrc
      ? `<img src="${escapeHtml(imageSrc)}" alt="Portrait of ${escapeHtml(guest.name)}" class="h-full w-full object-cover object-top" loading="lazy" />`
      : `<span class="font-serif text-5xl text-accent" aria-hidden="true">${escapeHtml(initials)}</span>`;
    const profileUrl = /^https?:\/\//i.test(String(guest.profileUrl || '').trim())
      ? String(guest.profileUrl).trim()
      : '';
    const profileLabel = /scholar\.google\./i.test(profileUrl) ? 'Google Scholar' : 'University profile';

    return `
      <article class="grid grid-cols-1 sm:grid-cols-12 gap-5 sm:gap-7 py-6 sm:py-8 hairline-b">
        <a href="/guests/${escapeHtml(slug)}/" class="sm:col-span-3">
          <div class="guest-portrait aspect-[16/10] flex items-center justify-center overflow-hidden border border-hairline">
            ${portrait}
          </div>
        </a>
        <div class="sm:col-span-9">
          <div class="flex flex-wrap items-center gap-3 mb-3">
            <span class="font-mono text-[10px] uppercase tracking-widest text-accent">Upcoming guest</span>
            <span class="font-mono text-[10px] uppercase tracking-widest text-muted">${escapeHtml(guest.field)}</span>
          </div>
          <h3 class="font-serif text-2xl sm:text-3xl text-primary">
            <a href="/guests/${escapeHtml(slug)}/" class="hover:text-accent transition-colors">${escapeHtml(guest.name)}</a>
          </h3>
          <p class="max-w-3xl mt-3 text-sm text-secondary font-light leading-relaxed">${escapeHtml(bio)}</p>
          <div class="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
            <a href="/guests/${escapeHtml(slug)}/" class="inline-block font-mono text-[10px] uppercase tracking-widest text-accent hover:text-primary transition-colors">Read guest profile →</a>
            ${profileUrl ? `<a href="${escapeHtml(profileUrl)}" target="_blank" rel="noopener noreferrer" class="inline-block font-mono text-[10px] uppercase tracking-widest text-secondary hover:text-primary transition-colors">${profileLabel} ↗</a>` : ''}
          </div>
        </div>
      </article>
    `;
  }).join('');
}

function renderEpisodes() {
  const container = document.getElementById('episodes-grid');
  if (EPISODES.length === 0) {
    container.innerHTML = `
      <div class="episode-empty border border-hairline px-6 py-12 sm:px-10 sm:py-16">
        <span class="font-mono text-[10px] uppercase tracking-widest text-accent">The archive is open</span>
        <h3 class="font-serif text-2xl sm:text-3xl text-primary mt-3">The first conversation is on its way.</h3>
        <p class="max-w-2xl mt-3 text-sm text-secondary leading-relaxed">
          Once an episode is released, it will appear here with its guest, notes, and recording. For now, meet the upcoming guests above.
        </p>
      </div>
    `;
    return;
  }

  container.innerHTML = EPISODES.slice(0, 2).map((episode, index) => {
    const slug = episode.slug || slugify(episode.title);
    return `
    <article class="episode-card border border-hairline p-5 sm:p-7">
      <div class="flex flex-wrap items-center justify-between gap-3 font-mono text-[10px] uppercase tracking-widest text-muted">
        <span class="text-accent">Episode ${String(index + 1).padStart(2, '0')}</span>
        ${episode.date ? `<span>${escapeHtml(episode.date)}</span>` : ''}
      </div>
      <h3 class="font-serif text-2xl sm:text-3xl text-primary mt-5">
        <a href="/episodes/${escapeHtml(slug)}/" class="hover:text-accent transition-colors">${escapeHtml(episode.title)}</a>
      </h3>
      <p class="mt-2 font-mono text-xs text-secondary">${escapeHtml(episode.guest)}</p>
      <p class="mt-4 text-sm text-secondary font-light leading-relaxed">${escapeHtml(episode.summary)}</p>
      <a href="/episodes/${escapeHtml(slug)}/" class="inline-block mt-5 font-mono text-[10px] uppercase tracking-widest text-accent">Episode details →</a>
    </article>
  `;
  }).join('');
}

function renderEditorialContent() {
  const fields = document.getElementById('editorial-fields');
  const questions = document.getElementById('editorial-questions');
  const quotes = document.getElementById('editorial-quotes');

  fields.innerHTML = EDITORIAL_CONTENT.fields.map((field) => `
    <span class="rounded-full border border-hairline px-3 py-2 font-mono text-[10px] text-secondary">${escapeHtml(field)}</span>
  `).join('');

  if (questions) {
    questions.innerHTML = EDITORIAL_CONTENT.questions.map((item, index) => `
      <article class="border-t border-hairline py-4">
        <div class="font-mono text-[10px] uppercase tracking-widest text-accent">${String(index + 1).padStart(2, '0')} / ${escapeHtml(item.field)}</div>
        <p class="font-serif text-lg sm:text-xl text-primary mt-2 leading-snug">${escapeHtml(item.text)}</p>
      </article>
    `).join('');
  }

  quotes.innerHTML = EDITORIAL_CONTENT.quotes.map((quote) => `
    <blockquote class="border-l border-accent pl-4 py-1">
      <p class="font-serif italic text-xl text-primary leading-snug">“${escapeHtml(quote)}”</p>
      <cite class="block mt-3 font-mono text-[10px] not-italic uppercase tracking-widest text-muted">Open Spectrum editorial note</cite>
    </blockquote>
  `).join('');
}

function renderSocialLinks() {
  const container = document.getElementById('social-links');
  const platforms = [
    { key: 'instagram', label: 'Instagram' },
    { key: 'youtube', label: 'YouTube' },
    { key: 'facebook', label: 'Facebook' }
  ];

  container.innerHTML = platforms.map(({ key, label }) => {
    const url = String(SOCIAL_LINKS[key] || '').trim();
    if (url && !/^https:\/\/[^\s]+$/i.test(url)) {
      throw new Error(`${label} link must be a complete HTTPS URL.`);
    }

    return url
      ? `<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer" class="border border-hairline p-4 hover:border-strong transition-colors"><span class="block font-serif text-xl text-primary">${label}</span><span class="block mt-2 font-mono text-[10px] uppercase tracking-widest text-accent">Open official page ↗</span></a>`
      : `<div class="border border-hairline p-4"><span class="block font-serif text-xl text-primary">${label}</span><span class="block mt-2 font-mono text-[10px] uppercase tracking-widest text-muted">Link coming soon</span></div>`;
  }).join('');
}

function renderGallery() {
  const gallery = document.getElementById('gallery-grid');
  if (GALLERY_ITEMS.length === 0) {
    gallery.innerHTML = `
      <div class="gallery-empty border border-hairline px-6 py-14 sm:px-10 sm:py-20 text-center">
        <div class="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-full border border-hairline font-mono text-2xl text-accent" aria-hidden="true">+</div>
        <h3 class="font-serif text-2xl text-primary">The gallery is getting ready.</h3>
        <p class="mx-auto mt-3 max-w-lg text-sm text-secondary leading-relaxed">
          Put a photo in <code>public/images/</code>, then add its image path, alt text, and caption to <code>src/data/gallery.json</code>.
        </p>
      </div>
    `;
    return;
  }

  gallery.innerHTML = GALLERY_ITEMS.map((item, index) => `
    <figure class="group">
      <button type="button" data-gallery-index="${index}" aria-label="View full photo: ${escapeHtml(item.caption)}" class="block w-full text-left focus:outline-none">
        <div class="relative aspect-[4/3] overflow-hidden bg-secondary border border-hairline">
          <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.alt)}" class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" loading="lazy" />
          <span class="pointer-events-none absolute bottom-3 right-3 px-2.5 py-1 bg-primary/90 border border-hairline font-mono text-[10px] uppercase tracking-widest text-primary opacity-0 group-hover:opacity-100 transition-opacity">View</span>
        </div>
      </button>
      <figcaption class="pt-3">
        <div class="font-serif text-lg text-primary">${escapeHtml(item.caption)}</div>
        ${item.credit ? `<div class="mt-1 font-mono text-[10px] text-muted">${escapeHtml(item.credit)}</div>` : ''}
      </figcaption>
    </figure>
  `).join('');

  gallery.querySelectorAll('[data-gallery-index]').forEach((button) => {
    button.addEventListener('click', () => {
      openLightbox(Number(button.getAttribute('data-gallery-index')));
    });
  });
}

function renderLightbox() {
  if (!GALLERY_ITEMS.length) return;
  const item = GALLERY_ITEMS[lightboxIndex];
  document.getElementById('lightbox-counter').textContent =
    `${String(lightboxIndex + 1).padStart(2, '0')} / ${String(GALLERY_ITEMS.length).padStart(2, '0')}`;
  const img = document.getElementById('lightbox-image');
  img.src = item.image;
  img.alt = item.alt;
  document.getElementById('lightbox-caption').textContent = item.caption || '';
  document.getElementById('lightbox-credit').textContent = item.credit || '';
}

function openLightbox(index) {
  if (!GALLERY_ITEMS.length) return;
  lightboxIndex = ((index % GALLERY_ITEMS.length) + GALLERY_ITEMS.length) % GALLERY_ITEMS.length;
  renderLightbox();
  document.getElementById('gallery-lightbox').classList.add('open');
}

function closeLightbox() {
  document.getElementById('gallery-lightbox').classList.remove('open');
}

function stepLightbox(delta) {
  if (!GALLERY_ITEMS.length) return;
  openLightbox(lightboxIndex + delta);
}

function openPitchModal(mode = 'guest') {
  switchPitchMode(mode);
  document.getElementById('pitch-modal-backdrop').classList.add('open');
}

function closePitchModal() {
  document.getElementById('pitch-modal-backdrop').classList.remove('open');
}

function switchPitchMode(mode) {
  pitchMode = mode;
  document.getElementById('pitch-modal-title').textContent =
    mode === 'guest' ? 'Propose a Conversation' : 'Nominate a Scholar or Clinician';
  document.getElementById('tab-guest').className =
    mode === 'guest' ? 'text-primary border-b border-strong pb-1' : 'text-muted hover:text-primary pb-1';
  document.getElementById('tab-nominate').className =
    mode === 'nominate' ? 'text-primary border-b border-strong pb-1' : 'text-muted hover:text-primary pb-1';
  updatePitchPreview();
}

function updatePitchPreview() {
  const name = document.getElementById('pitch-name').value.trim() || '[Name & Title]';
  const org = document.getElementById('pitch-org').value.trim() || '[Institution / Hospital]';
  const lang = document.getElementById('pitch-lang').value;
  const email = document.getElementById('pitch-email').value.trim() || '[Return Email]';
  const topic = document.getElementById('pitch-topic').value.trim() || '[Subject of Inquiry]';
  const subject = `Open Spectrum Inquiry: ${name} (${org})`;
  const body = [
    'To: Open Spectrum Editorial Desk',
    `Type: ${pitchMode === 'guest' ? 'Guest Proposal' : 'Scholar Nomination'}`,
    `Name: ${name}`,
    `Affiliation: ${org}`,
    `Language: ${lang}`,
    `Contact: ${email}`,
    '',
    'Inquiry:',
    topic
  ].join('\n');

  document.getElementById('pitch-preview-box').textContent = body;
  document.getElementById('pitch-mailto-link').setAttribute(
    'href',
    `mailto:openspectrum.manager@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
  );
}

['pitch-name', 'pitch-org', 'pitch-lang', 'pitch-email', 'pitch-topic'].forEach((id) => {
  document.getElementById(id).addEventListener('input', updatePitchPreview);
});

async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }

  const element = document.createElement('textarea');
  element.value = text;
  element.style.position = 'fixed';
  element.style.opacity = '0';
  document.body.appendChild(element);
  let copied = false;
  try {
    element.select();
    copied = document.execCommand('copy');
  } finally {
    element.remove();
  }
  if (!copied) throw new Error('The browser did not allow copying to the clipboard.');
}

async function copyFormattedPitch() {
  try {
    await copyText(document.getElementById('pitch-preview-box').textContent);
    showToast('Inquiry brief copied');
  } catch (error) {
    console.error('Could not copy the inquiry brief:', error);
    showToast('Could not copy. Please select and copy the text.');
  }
}

async function copyDeskEmail() {
  try {
    await copyText('openspectrum.manager@gmail.com');
    showToast('Copied openspectrum.manager@gmail.com');
  } catch (error) {
    console.error('Could not copy the editorial email:', error);
    showToast('Could not copy the email address.');
  }
}

async function copyStudioAddress() {
  try {
    await copyText(STUDIO_ADDRESS);
    showToast('Studio address copied');
  } catch (error) {
    console.error('Could not copy the studio address:', error);
    showToast('Could not copy the studio address.');
  }
}

function showToast(message) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.remove('opacity-0');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.add('opacity-0'), 2200);
}

document.getElementById('header-pitch-btn').addEventListener('click', () => openPitchModal('guest'));
document.getElementById('compose-inquiry-btn').addEventListener('click', () => openPitchModal('guest'));
document.getElementById('copy-email-btn').addEventListener('click', copyDeskEmail);
document.getElementById('pitch-modal-close').addEventListener('click', closePitchModal);
document.getElementById('tab-guest').addEventListener('click', () => switchPitchMode('guest'));
document.getElementById('tab-nominate').addEventListener('click', () => switchPitchMode('nominate'));
document.getElementById('copy-pitch-btn').addEventListener('click', copyFormattedPitch);
document.getElementById('pitch-modal-backdrop').addEventListener('click', (event) => {
  if (event.target === event.currentTarget) closePitchModal();
});
document.getElementById('copy-address-btn').addEventListener('click', copyStudioAddress);
document.getElementById('lightbox-close').addEventListener('click', closeLightbox);
document.getElementById('lightbox-prev').addEventListener('click', () => stepLightbox(-1));
document.getElementById('lightbox-next').addEventListener('click', () => stepLightbox(1));
document.getElementById('gallery-lightbox').addEventListener('click', (event) => {
  if (event.target === event.currentTarget) closeLightbox();
});

document.addEventListener('keydown', (event) => {
  const tag = document.activeElement.tagName.toLowerCase();
  const lightboxOpen = document.getElementById('gallery-lightbox').classList.contains('open');
  if (event.key === 'Escape') {
    closePitchModal();
    closeLightbox();
    setMobileMenuOpen(false);
  }
  if (lightboxOpen) {
    if (event.key === 'ArrowLeft') stepLightbox(-1);
    if (event.key === 'ArrowRight') stepLightbox(1);
    return;
  }
  if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
  if (event.key.toLowerCase() === 't') toggleTheme();
});

function setMobileMenuOpen(isOpen) {
  const menu = document.getElementById('mobile-navigation');
  const button = document.getElementById('mobile-menu-toggle');
  menu.classList.toggle('hidden', !isOpen);
  button.setAttribute('aria-expanded', String(isOpen));
  button.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
  button.title = isOpen ? 'Close menu' : 'Open menu';
  document.getElementById('menu-icon-open').classList.toggle('hidden', isOpen);
  document.getElementById('menu-icon-close').classList.toggle('hidden', !isOpen);
}

document.getElementById('mobile-menu-toggle').addEventListener('click', () => {
  const isOpen = document.getElementById('mobile-menu-toggle').getAttribute('aria-expanded') === 'true';
  setMobileMenuOpen(!isOpen);
});

document.querySelectorAll('.mobile-navigation-link').forEach((link) => {
  link.addEventListener('click', () => setMobileMenuOpen(false));
});

window.addEventListener('resize', () => {
  resizeCanvas();
  if (window.matchMedia('(min-width: 1024px)').matches) setMobileMenuOpen(false);
});

renderUpcomingGuests();
renderEpisodes();
renderEditorialContent();
renderSocialLinks();
renderGallery();
updatePitchPreview();
resizeCanvas();
animateFilament();
initScrollChoreography();
