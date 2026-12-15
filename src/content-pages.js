import './styles.css';

const menuButton = document.getElementById('mobile-menu-toggle');
const mobileNavigation = document.getElementById('mobile-navigation');
const themeButton = document.getElementById('theme-toggle');
const themeLabel = document.getElementById('theme-label');
const openIcon = document.getElementById('menu-icon-open');
const closeIcon = document.getElementById('menu-icon-close');

function setMenuOpen(isOpen) {
  if (!menuButton || !mobileNavigation) return;
  mobileNavigation.classList.toggle('hidden', !isOpen);
  menuButton.setAttribute('aria-expanded', String(isOpen));
  menuButton.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
  menuButton.title = isOpen ? 'Close menu' : 'Open menu';
  openIcon.classList.toggle('hidden', isOpen);
  closeIcon.classList.toggle('hidden', !isOpen);
}

if (menuButton) {
  menuButton.addEventListener('click', () => {
    setMenuOpen(menuButton.getAttribute('aria-expanded') !== 'true');
  });

  document.querySelectorAll('.mobile-navigation-link').forEach((link) => {
    link.addEventListener('click', () => setMenuOpen(false));
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') setMenuOpen(false);
  });
}

if (themeButton && themeLabel) {
  const applySubpageTheme = (theme) => {
    const isNoir = theme === 'noir';
    document.documentElement.setAttribute('data-theme', isNoir ? 'noir' : '');
    themeLabel.textContent = isNoir ? 'Noir' : 'Paper';
    try {
      localStorage.setItem('open-spectrum-theme', isNoir ? 'noir' : 'paper');
    } catch {}
  };

  try {
    const savedTheme = localStorage.getItem('open-spectrum-theme');
    if (savedTheme === 'noir' || savedTheme === 'paper') applySubpageTheme(savedTheme);
  } catch {}

  themeButton.addEventListener('click', () => {
    const nextTheme = document.documentElement.getAttribute('data-theme') === 'noir' ? 'paper' : 'noir';
    applySubpageTheme(nextTheme);
  });
}

const menuMediaQuery = window.matchMedia('(min-width: 1024px)');
menuMediaQuery.addEventListener('change', (event) => {
  if (event.matches) setMenuOpen(false);
});
