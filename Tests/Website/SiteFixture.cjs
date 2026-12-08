const { existsSync } = require("node:fs");
const { resolve, join } = require("node:path");
const { createRequire } = require("node:module");
const { chromium } = createRequire(resolve("media/image/package.json"))("playwright");

const build = resolve(process.env.WEBSITE_BUILD || "Build/Website/GA4Review");
const origin = "https://kuo-chun-ting.github.io";
const base = "/boundless-translator/";

// Serve the real Jekyll output from disk. Intercept every request, including the Google tag.
async function openSite(browser, t, { host = origin, javaScriptEnabled = true, locale = "en-US" } = {}) {
  const context = await browser.newContext({ reducedMotion: "reduce", javaScriptEnabled, locale });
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
    const path = join(build, file);
    if (!existsSync(path)) return route.fulfill({ status: 404, body: "Not found" });
    return route.fulfill({ path });
  });
  const page = await context.newPage();
  return { context, page, tagLoads };
}

module.exports = { chromium, origin, base, openSite };
