const { before, after, test } = require("node:test");
const assert = require("node:assert/strict");
const { resolve, join } = require("node:path");
const { createRequire } = require("node:module");
const { chromium } = createRequire(resolve("media/image/package.json"))("playwright");

const build = resolve(process.env.WEBSITE_BUILD || "Build/Website/GA4Review");
const origin = "https://kuo-chun-ting.github.io";
const base = "/boundless-translator/";
const stream = "G-ZFRRBDYJFV";
let browser;

before(async () => { browser = await chromium.launch({ channel: "chrome" }); });
after(async () => { await browser?.close(); });

// Serve the real Jekyll output from disk. Intercept every request, including the Google tag.
async function openSite(t, host = origin) {
  const context = await browser.newContext({ reducedMotion: "reduce" });
  t.after(() => context.close());
  const tagLoads = [];
  await context.route("**/*", async route => {
    const url = new URL(route.request().url());
    if (url.origin === "https://www.googletagmanager.com") {
      tagLoads.push(url.href);
      return route.fulfill({ contentType: "application/javascript", body: "/* test double */" });
    }
    if (url.origin !== host || !url.pathname.startsWith(base)) return route.abort();
    const file = url.pathname.slice(base.length) + (url.pathname.endsWith("/") ? "index.html" : "");
    return route.fulfill({ path: join(build, file) });
  });
  const page = await context.newPage();
  await page.goto(host + base + "zh-tw/");
  return { context, page, tagLoads };
}

test("test_consent_when_declined_then_no_tag_on_first_or_later_pages", async t => {
  // Arrange
  const { page, tagLoads } = await openSite(t);
  assert.equal(await page.locator("#analytics-consent").isVisible(), true);
  assert.equal(await page.evaluate(() => typeof window.dataLayer), "undefined");

  // Act
  await page.getByRole("button", { name: "拒絕", exact: true }).click();
  assert.equal(await page.evaluate(() => document.activeElement.id), "content");
  await page.goto(origin + base + "fr/support/");

  // Assert
  assert.equal(await page.locator("#analytics-consent").isHidden(), true);
  assert.deepEqual(tagLoads, []);
  await page.locator("#analytics-settings").click();
  assert.equal(await page.getByRole("button", { name: "Refuser" }).getAttribute("aria-pressed"), "true");
});

test("test_consent_when_granted_then_configures_one_tag_with_ads_disabled", async t => {
  // Arrange
  const { page, tagLoads } = await openSite(t);

  // Act
  await Promise.all([
    page.waitForResponse(response => response.url().startsWith("https://www.googletagmanager.com/")),
    page.locator("button[value=granted]").click()
  ]);
  await page.locator("#analytics-settings").click();
  await page.locator("button[value=granted]").click();

  // Assert
  assert.deepEqual(tagLoads, ["https://www.googletagmanager.com/gtag/js?id=" + stream]);
  const commands = await page.evaluate(() => window.dataLayer.map(args => Array.from(args)));
  assert.deepEqual(commands.map(args => args[0]), ["consent", "consent", "js", "config"]);
  assert.equal(commands[0][2].ad_storage, "denied");
  assert.equal(commands[1][2].analytics_storage, "granted");
  assert.equal(commands[3][1], stream);
  assert.equal(commands[3][2].allow_google_signals, false);
});

test("test_consent_when_withdrawn_then_clears_site_cookies_and_stops_in_both_tabs", async t => {
  // Arrange
  const { context, page, tagLoads } = await openSite(t);
  await page.locator("button[value=granted]").click();
  const other = await context.newPage();
  await other.goto(origin + base + "ja/setup/");
  assert.equal(await other.locator("#analytics-consent").isHidden(), true);
  await page.evaluate(() => {
    document.cookie = "boundless_ga=test; path=/boundless-translator";
    document.cookie = "theme=dark; path=/";
  });

  // Act
  await page.locator("#analytics-settings").click();
  await Promise.all([
    page.waitForEvent("domcontentloaded"), other.waitForEvent("domcontentloaded"),
    page.locator("button[value=denied]").click()
  ]);

  // Assert
  assert.equal(tagLoads.length, 2);
  assert.deepEqual((await context.cookies()).map(cookie => cookie.name), ["theme"]);
  for (const tab of [page, other]) {
    assert.equal(await tab.evaluate(() => typeof window.dataLayer), "undefined");
    assert.equal(await tab.locator("#analytics-consent").isHidden(), true);
  }
});

test("test_consent_when_previewed_then_acceptance_never_contacts_google", async t => {
  // Arrange
  const { page, tagLoads } = await openSite(t, "http://localhost:4000");

  // Act
  await page.locator("button[value=granted]").click();
  await page.reload();

  // Assert
  assert.equal(await page.locator("#analytics-consent").isHidden(), true);
  assert.deepEqual(tagLoads, []);
  assert.equal(await page.evaluate(() => typeof window.dataLayer), "undefined");
});

test("test_card_when_resized_then_floats_without_shifting_the_page", async t => {
  for (const [width, height] of [[1280, 800], [390, 844]]) {
    for (const scheme of ["light", "dark"]) {
      // Arrange
      const { page } = await openSite(t);
      await page.setViewportSize({ width, height });
      await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
      const card = page.locator("#analytics-consent");

      // Act
      await page.mouse.move(0, 0);
      const box = await card.boundingBox();
      const buttons = await card.locator("button").all();
      const bounds = await Promise.all(buttons.map(button => button.boundingBox()));
      const heading = page.getByRole("heading", { level: 1 });
      const position = await heading.boundingBox();
      if (process.env.CONSENT_SCREENSHOTS) {
        await page.screenshot({ path: join(process.env.CONSENT_SCREENSHOTS, width + "-" + scheme + ".png") });
      }
      await buttons[0].click();
      await page.evaluate(() => window.scrollTo(0, 0));

      // Assert
      const margin = width === 390 ? 12 : 24;
      assert.equal(box.x + box.width, width - margin);
      assert.equal(box.width, width === 390 ? width - 24 : 360);
      assert.ok(Math.abs(box.y + box.height - height + margin) < 1);
      if (width === 390) assert.equal(bounds[0].width, bounds[1].width);
      assert.deepEqual(await heading.boundingBox(), position);
      assert.equal(await page.locator(".skip").evaluate(el => el.getBoundingClientRect().right < 0), true);
    }
  }
});
