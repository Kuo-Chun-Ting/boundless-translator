(() => {
  const panel = document.getElementById("analytics-consent");
  const settings = document.getElementById("analytics-settings");
  const buttons = panel.querySelectorAll("button");
  const { measurementId, cookiePath, siteOrigin } = panel.dataset;
  const preferenceKey = "boundless-translator.analytics-consent";
  const cookiePrefix = "boundless";
  let started = false;
  let openedFromFooter = false;

  function readChoice() {
    try { return localStorage.getItem(preferenceKey); } catch { return null; }
  }

  /** @param {string | null} choice */
  function applyChoice(choice) {
    panel.hidden = choice === "granted" || choice === "denied";
    for (const button of buttons) {
      button.setAttribute("aria-pressed", String(choice === button.value));
    }
    if (choice === "granted") {
      if (!started && location.origin === siteOrigin) startAnalytics();
    } else if (started) {
      // Disable collection (including unload events) before unloading the running tag.
      window["ga-disable-" + measurementId] = true;
      for (const entry of document.cookie.split(";")) {
        const name = entry.trim().split("=")[0];
        if (name.startsWith(cookiePrefix + "_")) {
          document.cookie = name + "=; Max-Age=0; Path=" + cookiePath;
        }
      }
      location.reload();
    }
  }

  function startAnalytics() {
    started = true;
    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    gtag("consent", "default", {
      analytics_storage: "denied", ad_storage: "denied",
      ad_user_data: "denied", ad_personalization: "denied"
    });
    gtag("consent", "update", { analytics_storage: "granted" });
    gtag("js", new Date());
    gtag("config", measurementId, {
      cookie_domain: "none", cookie_path: cookiePath, cookie_prefix: cookiePrefix,
      allow_google_signals: false, allow_ad_personalization_signals: false
    });
    const tag = document.createElement("script");
    tag.async = true;
    tag.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(measurementId);
    document.head.append(tag);
  }

  settings.hidden = false;
  settings.addEventListener("click", () => {
    openedFromFooter = true;
    panel.hidden = false;
    (panel.querySelector('[aria-pressed="true"]') || buttons[0]).focus();
  });
  for (const button of buttons) {
    button.addEventListener("click", () => {
      try { localStorage.setItem(preferenceKey, button.value); } catch {}
      applyChoice(button.value);
      const focusTarget = openedFromFooter ? settings : document.getElementById("content");
      focusTarget.focus({ preventScroll: true });
      openedFromFooter = false;
    });
  }
  window.addEventListener("storage", (event) => {
    if (event.key === preferenceKey || event.key === null) applyChoice(readChoice());
  });
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) applyChoice(readChoice());
  });
  applyChoice(readChoice());
})();
