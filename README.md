# Open Spectrum

A lightweight, editable website for Open Spectrum and its upcoming conversations.

## Run locally

1. Install [Node.js](https://nodejs.org/) if it is not already installed.
2. In this folder, run `npm install`.
3. Run `npm run dev` and open the local address Vite prints.
4. Run `npm run build` to create the production site in `dist/`.

## Edit the content

- **Upcoming guests:** edit `src/data/upcoming-guests.json`. Add a guest object with `name` and `bio`; `field`, `topics`, and `image` are optional. Add portraits under `public/images/` and reference them with paths like `/images/guest.jpg`.
- **Released episodes:** edit `src/data/episodes.json`. Add an object with `title`, `guest`, and `summary`; `date`, `audioUrl`, and `notes` are optional. Put audio files in `public/audio/` and use a path such as `/audio/episode-01.mp3`. The archive stays in its welcoming empty state until you add an episode.
- **Guest and episode pages:** each entry automatically gets a listing card and its own detail page when the site is built. An optional `slug` field sets a permanent URL (for example, `dr-shiladitya-chakraborty`); if omitted, the URL is made from the name or title. Give entries unique slugs and avoid changing them after sharing their links.
- **Homepage previews:** the first two guests and episodes in their JSON files appear on the homepage. Put featured guests first and keep episodes ordered newest-first; the full collections stay on their dedicated pages.
- **Photos:** copy an image into `public/images/`. For a guest portrait, set that guest's `image` to `/images/your-photo.jpg` in `src/data/upcoming-guests.json`. To add a gallery photo, add an entry to `src/data/gallery.json`:
  ```json
  {
    "image": "/images/studio-session.jpg",
    "alt": "Open Spectrum recording setup in the studio",
    "caption": "Preparing for a conversation",
    "credit": "Optional photographer credit"
  }
  ```
- **Research approach, fields, questions, and original quotes:** edit `src/data/editorial-content.json`. The quotes displayed there are Open Spectrum's own editorial lines, not quotes from guests or researchers.
- **Open Spectrum social pages:** add full `https://` URLs to `src/data/social-links.json`. Until a URL is added, the site shows a non-clickable “Link coming soon” placeholder.
- **Page text and layout:** edit `index.html`.
- **Colors and visual styling:** edit `src/styles.css`. The paper grain and slow-moving background glow are CSS-only and respect reduced-motion preferences.
- **Branding:** the transparent logo is `public/images/open-spectrum-logo.png`; the matching browser icon is `public/favicon.svg`. The link-preview artwork is `public/images/open-spectrum-social.png`.

Changes to JSON content appear after refreshing the local site. Guest and episode listing/detail pages are served locally by Vite and generated for production by `npm run build`.

The Studio section includes a small Google Maps embed using the place ID resolved from the studio's supplied location link. "Open exact location in Maps" opens that original link.

## Publish on GitHub Pages

The `.github/workflows/deploy.yml` workflow builds and deploys the site to `openspectrum.github.io` whenever changes are pushed to `main`. In the repository's **Settings → Pages**, choose **GitHub Actions** as the build and deployment source. The workflow can also be started manually from the Actions tab. Canonical and social-preview URLs in `index.html` are already set to `https://openspectrum.github.io/`.
