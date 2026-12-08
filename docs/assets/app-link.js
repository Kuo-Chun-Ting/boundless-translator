(() => {
  const storageKey = "boundless-translator.website-language";
  // Content pages save menu choices. App entry pages use those choices to redirect.
  const languageMenu = document.querySelector("details.languages");
  if (languageMenu) {
    languageMenu.addEventListener("click", event => {
      const link = event.target.closest("a[hreflang]");
      if (link) {
        try { localStorage.setItem(storageKey, link.hreflang); } catch {}
      }
    });
    return;
  }

  /** @param {string|null} identifier @returns {string[]} */
  function languageCandidates(identifier) {
    if (!identifier) return [];
    let locale;
    try {
      locale = new Intl.Locale(identifier);
    } catch {
      return [];
    }

    const candidates = [locale.baseName];
    if (locale.language === "zh") {
      const script = locale.maximize().script;
      if (script === "Hant") candidates.push("zh-TW");
      if (script === "Hans") candidates.push("zh-CN");
    } else if (!locale.script || locale.script === new Intl.Locale(locale.language).maximize().script) {
      candidates.push(locale.language);
    }
    return candidates;
  }

  const translations = new Map();
  for (const link of document.querySelectorAll("link[hreflang]")) {
    translations.set(link.hreflang.toLowerCase(), link.href);
  }
  let savedLanguage;
  try { savedLanguage = localStorage.getItem(storageKey); } catch {}
  const preferred = savedLanguage ? [savedLanguage] : navigator.languages;
  const match = preferred.flatMap(languageCandidates).find(tag => translations.has(tag.toLowerCase()));
  location.replace(translations.get(match?.toLowerCase()) ?? document.querySelector("a").href);
})();
