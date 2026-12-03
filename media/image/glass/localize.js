async function localizeSlide() {
  const requested = new URL(location.href).searchParams.get('lang') || 'en';
  const [language] = Intl.getCanonicalLocales(requested);
  document.documentElement.lang = language;
  // The file-based renderer supplies the same JSON that a web preview fetches.
  const strings = window.imageStrings ?? await fetch(`../locales/${language}.json`).then(response => {
    if (!response.ok) throw Error(`Cannot load image copy for ${language}`);
    return response.json();
  });
  for (const element of document.querySelectorAll('[data-copy]')) {
    const key = element.dataset.copy;
    const value = strings[key];
    if (typeof value !== 'string' || !value.trim()) throw Error(`Missing ${language} image copy: ${key}`);
    // Captions also contain inline SVG artwork. Keep it after the text.
    const label = document.createDocumentFragment();
    value.split('\n').forEach((line, index) => {
      if (index) label.append(document.createElement('br'));
      label.append(line);
    });
    element.prepend(label);
  }
}

window.imageCopyReady = localizeSlide();
