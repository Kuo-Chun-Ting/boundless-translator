const { before, after, test } = require("node:test");
const assert = require("node:assert/strict");
const { chromium, origin, base, openSite } = require("./SiteFixture.cjs");
let browser;

before(async () => { browser = await chromium.launch({ channel: "chrome" }); });
after(async () => { await browser?.close(); });

async function verifyFeaturesInView(page) {
  await page.waitForFunction(() => {
    const section = document.getElementById("features");
    if (!section || window.scrollY === 0) return false;
    const top = section.getBoundingClientRect().top;
    return top >= -1 && top < window.innerHeight;
  }, undefined, { timeout: 4000 });
}

for (const [entry, language, target] of [
  ["setup", "ja", "ja/setup/"],
  ["features", "fr-CA", "fr/#features"],
  ["support", "zh-Hant-HK", "zh-tw/support/"],
  ["setup", "zh-Hans", "zh-cn/setup/"],
  ["support", "qaa", "en/support/"],
  ["support", "zh-HK", "zh-tw/support/"],
  ["features", "en-US", "#features"],
]) {
  test(`test_redirect_when_${entry}_requests_${language}_then_opens_${target}`, async t => {
    // Arrange
    const { page } = await openSite(browser, t, { locale: language });
    // Act
    await page.goto(origin + base + "go/" + entry + "/");
    // Assert
    await page.waitForURL(origin + base + target, { timeout: 4000 });
    assert.equal(await page.locator("body").getAttribute("class"), entry === "features" ? "home" : entry);
    if (target.endsWith("#features")) await verifyFeaturesInView(page);
  });
}

for (const [entry, target] of [["setup", "en/setup/"], ["support", "en/support/"], ["features", "#features"]]) {
  test(`test_redirect_when_scriptsDisabled_then_opens_english_${entry}`, async t => {
    // Arrange
    const { page } = await openSite(browser, t, { javaScriptEnabled: false, locale: "ja" });
    // Act
    await page.goto(origin + base + "go/" + entry + "/");
    // Assert
    await page.waitForURL(origin + base + target, { timeout: 4000 });
    assert.equal(await page.locator("body").getAttribute("class"), entry === "features" ? "home" : entry);
    if (entry === "features") await verifyFeaturesInView(page);
    if (entry === "support") {
      await page.locator("details.languages summary").click();
      await page.locator("details.languages a[lang=ja]").click();
      await page.waitForURL(origin + base + "ja/support/");
    }
  });
}

for (const consent of ["granted", "denied"]) {
  test(`test_redirect_when_consent_${consent}_then_counts_only_destination_and_preserves_back`, async t => {
    // Arrange
    const { page, tagLoads } = await openSite(browser, t, { locale: "ja" });
    const previous = origin + base + "en/support/";
    await page.goto(previous);
    await page.locator(`button[value=${consent}]`).click();
    if (consent === "granted") await page.waitForFunction(() => window.dataLayer?.length > 0);

    // Act
    await page.goto(origin + base + "go/setup/");
    await page.waitForURL(origin + base + "ja/setup/");

    // Assert
    assert.equal(tagLoads.length, consent === "granted" ? 2 : 0);
    await page.goBack();
    assert.equal(page.url(), previous);
  });
}

test("test_redirect_when_first_browser_language_is_unavailable_then_uses_next_supported_language", async t => {
  const { page } = await openSite(browser, t);
  await page.addInitScript(() => Object.defineProperty(navigator, "languages", { value: ["it", "fr-CA", "ja"] }));
  await page.goto(origin + base + "go/support/");
  await page.waitForURL(origin + base + "fr/support/");
});

test("test_redirect_when_language_selected_on_site_then_remembers_choice_across_tabs_and_entries", async t => {
  const { page, context } = await openSite(browser, t, { locale: "zh-TW" });
  await page.goto(origin + base + "go/setup/");
  await page.waitForURL(origin + base + "zh-tw/setup/");
  await page.locator("details.languages summary").click();
  await page.locator("details.languages a[hreflang=vi]").click();
  await page.waitForURL(origin + base + "vi/setup/");

  const nextTab = await context.newPage();
  await nextTab.goto(origin + base + "ja/support/");
  assert.equal(await nextTab.locator("html").getAttribute("lang"), "ja");
  await nextTab.goto(origin + base + "go/support/");
  await nextTab.waitForURL(origin + base + "vi/support/");
});

test("test_redirect_when_storage_is_blocked_then_uses_browser_language", async t => {
  const { page } = await openSite(browser, t, { locale: "ko" });
  await page.addInitScript(() => Object.defineProperty(window, "localStorage", {
    get() { throw new DOMException("Blocked", "SecurityError"); }
  }));
  await page.goto(origin + base + "go/setup/");
  await page.waitForURL(origin + base + "ko/setup/");
});

test("test_redirect_when_saved_language_has_no_translation_then_opens_english", async t => {
  const { page } = await openSite(browser, t, { locale: "ja" });
  await page.goto(origin + base + "ja/setup/");
  await page.evaluate(() => localStorage.setItem("boundless-translator.website-language", "it"));
  await page.goto(origin + base + "go/support/");
  await page.waitForURL(origin + base + "en/support/");
});
