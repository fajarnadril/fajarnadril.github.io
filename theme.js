(() => {
  const key = 'portfolio-color-mode';
  const root = document.documentElement;
  const valid = mode => mode === 'light' || mode === 'dark';
  const pageUrl = new URL(window.location.href);
  const isLocalFile = pageUrl.protocol === 'file:';
  let saved;
  try {
    saved = localStorage.getItem(key);
  } catch {
    // Local file views may block storage.
  }
  const requested = pageUrl.searchParams.get('theme');
  root.dataset.theme = valid(requested) ? requested : valid(saved) ? saved : 'dark';

  document.addEventListener('DOMContentLoaded', () => {
    const buttons = document.querySelectorAll('[data-color-mode]');
    const sync = () => {
      for (const button of buttons) {
        button.setAttribute('aria-pressed', String(button.dataset.colorMode === root.dataset.theme));
      }
      if (isLocalFile) {
        for (const link of document.querySelectorAll('a[href]')) {
          const href = link.getAttribute('href');
          if (!/^(?:index|cv|\d{2}-[^/?#]+)\.html(?:[?#]|$)/.test(href)) continue;
          const target = new URL(href, pageUrl);
          target.searchParams.set('theme', root.dataset.theme);
          link.href = href.split(/[?#]/)[0] + target.search + target.hash;
        }
      }
    };
    for (const button of buttons) {
      button.addEventListener('click', () => {
        const mode = button.dataset.colorMode;
        root.dataset.theme = mode;
        try {
          localStorage.setItem(key, mode);
        } catch {
          // The current page can still switch themes.
        }
        if (isLocalFile || pageUrl.searchParams.has('theme')) {
          pageUrl.searchParams.set('theme', mode);
          try {
            history.replaceState(null, '', pageUrl);
          } catch {
            // Some local file viewers restrict history updates.
          }
        }
        sync();
      });
    }
    sync();
  });
})();