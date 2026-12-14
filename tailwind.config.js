/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,json}', './scripts/**/*.js'],
  theme: {
    extend: {
      fontFamily: {
        serif: ['"Newsreader"', 'Georgia', 'serif'],
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        primary: 'var(--ink-primary)',
        secondary: 'var(--ink-secondary)',
        muted: 'var(--ink-muted)',
        accent: 'var(--accent)',
        elevated: 'var(--bg-elevated)',
        hairline: 'var(--border-hairline)',
        strong: 'var(--border-strong)',
      },
      backdropBlur: {
        xs: '2px',
      },
    },
  },
  plugins: [],
};
