(() => {
  /** @param {string|null} identifier @returns {string[]} */
  function languageCandidates(identifier) {
    if (!identifier) return [];
    let locale;
    try {
      locale = new Intl.Locale(identifier.replaceAll("_", "-"));
    } catch {
      return [];
    }

    const candidates = [locale.baseName];
    if (locale.language === "zh") {
      if (locale.script === "Hant") candidates.push("zh-TW");
      if (locale.script === "Hans") candidates.push("zh-CN");
    } else if (!locale.script || locale.script === new Intl.Locale(locale.language).maximize().script) {
      candidates.push(locale.language);
    }
    return candidates;
  }

  const translations = new Map();
  for (const link of document.querySelectorAll("link[hreflang]")) {
    translations.set(link.hreflang.toLowerCase(), link.href);
  }
  const requested = new URLSearchParams(location.search).get("lang");
  const match = languageCandidates(requested).find(tag => translations.has(tag.toLowerCase()));
  location.replace(translations.get(match?.toLowerCase()) ?? document.querySelector("a").href);
})();
