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
  ["features", "FR_ca", "fr/#features"],
  ["support", "zh-Hant-HK", "zh-tw/support/"],
  ["setup", "zh-Hans", "zh-cn/setup/"],
  ["support", "qaa", "en/support/"],
  ["features", "bad/tag", "#features"],
  ["setup", "", "en/setup/"],
]) {
  test(`test_redirect_when_${entry}_requests_${language || "no_language"}_then_opens_${target}`, async t => {
    // Arrange
    const { page } = await openSite(browser, t);
    // Act
    await page.goto(origin + base + "go/" + entry + "/?lang=" + encodeURIComponent(language));
    // Assert
    await page.waitForURL(origin + base + target, { timeout: 4000 });
    assert.equal(await page.locator("body").getAttribute("class"), entry === "features" ? "home" : entry);
    if (target.endsWith("#features")) await verifyFeaturesInView(page);
  });
}

for (const [entry, target] of [["setup", "en/setup/"], ["support", "en/support/"], ["features", "#features"]]) {
  test(`test_redirect_when_scriptsDisabled_then_opens_english_${entry}`, async t => {
    // Arrange
    const { page } = await openSite(browser, t, { javaScriptEnabled: false });
    // Act
    await page.goto(origin + base + "go/" + entry + "/?lang=ja");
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
    const { page, tagLoads } = await openSite(browser, t);
    const previous = origin + base + "en/support/";
    await page.goto(previous);
    await page.locator(`button[value=${consent}]`).click();
    if (consent === "granted") await page.waitForFunction(() => window.dataLayer?.length > 0);

    // Act
    await page.goto(origin + base + "go/setup/?lang=ja");
    await page.waitForURL(origin + base + "ja/setup/");

    // Assert
    assert.equal(tagLoads.length, consent === "granted" ? 2 : 0);
    await page.goBack();
    assert.equal(page.url(), previous);
  });
}
