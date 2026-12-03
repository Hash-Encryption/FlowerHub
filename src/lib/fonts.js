const THEME_FONT_URLS = {
  botanical:
    'https://fonts.googleapis.com/css2?family=Alexandria:wght@400;500;600;700&family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&display=swap',
  noir:
    'https://fonts.googleapis.com/css2?family=Alexandria:wght@400;500;600;700&family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&display=swap',
  velvet:
    'https://fonts.googleapis.com/css2?family=Alexandria:wght@400;500;600;700&family=Great+Vibes&display=swap',
  minimal:
    'https://fonts.googleapis.com/css2?family=Alexandria:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap',
};

THEME_FONT_URLS.stone = THEME_FONT_URLS.minimal;

export function loadThemeFonts(themeId = 'botanical') {
  const url = THEME_FONT_URLS[themeId] || THEME_FONT_URLS.botanical;
  const id = `fh-font-${themeId === 'stone' ? 'minimal' : themeId}`;
  if (document.getElementById(id)) return;

  const link = document.createElement('link');
  link.id = id;
  link.rel = 'stylesheet';
  link.href = url;
  document.head.appendChild(link);
}
