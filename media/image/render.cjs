const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {parseArgs} = require('node:util');
const {chromium} = require('playwright');
const {PNG} = require('pngjs');

const appStore = path.resolve(__dirname, '../../app-store');
const {values: options} = parseArgs({options: {
  lang: {type: 'string', default: 'en'},
  write: {type: 'boolean'},
  out: {type: 'string'},
  'dictionary-dust': {type: 'boolean'},
  recording: {type: 'boolean'},
}});
const [language] = Intl.getCanonicalLocales(options.lang);
const referenceDirectory = path.join(appStore, 'image', language === 'en' ? '' : language.toLowerCase());

/** @returns {string | undefined} */
function createOutputDirectory() {
  if (!options.write && options.out !== undefined) throw Error('--out requires --write.');
  if (!options.write) return undefined;
  if (!options.out) throw Error('--write requires --out <new-directory>.');
  const directory = path.resolve(appStore, options.out);
  if (fs.existsSync(directory)) throw Error(`Refusing to overwrite existing directory: ${directory}`);
  fs.mkdirSync(path.dirname(directory), {recursive: true});
  fs.mkdirSync(directory);
  return directory;
}

/** @returns {Array<{source: string, selector?: string, output: string, kind?: string}>} */
function listPages() {
  const dictionary = {source: 'glass/dictionary-blur-options.html', selector: '#option-2-dust', output: '03-dictionary.png'};
  if (options['dictionary-dust']) return [dictionary];
  return [
    ...[['selection', '01-selection'], ['screenshot', '02-screenshot']].map(([selector, name]) => ({
      source: 'glass/recording.html', selector: `#${selector}`,
      output: `${name}.png`,
      kind: selector === 'screenshot' ? 'recording-menu' : undefined,
    })),
    dictionary,
    {source: 'glass/04-settings.html', output: '04-settings.png'},
  ];
}

/** @param {import('playwright').Page} page @param {string} source @returns {Promise<Buffer>} */
async function renderLayout(page, source, selector = '.slide', selectedScreenshot) {
  const url = pathToFileURL(path.join(__dirname, source));
  url.searchParams.set('lang', language);
  await page.goto(url.href);
  if (selector === '#option-2-dust') {
    // Keep the approved image's document Y origin at 1.6x rasterization.
    // Moving it from 1032 to 0 changes subpixel rounding, even after scrolling.
    // This padding stays outside the captured slide; no old layout is retained.
    await page.evaluate(() => { document.body.style.paddingTop = '1032px'; });
  }
  await page.evaluate(async () => {
    await window.imageCopyReady;
    await document.fonts.ready;
    await Promise.all([...document.querySelectorAll('img, image')].map(element => {
      const image = new Image();
      image.src = element.getAttribute('src') || element.getAttribute('href');
      return image.decode();
    }));
  });
  if (selectedScreenshot) await arrangeScreenshot(page);
  return page.locator(selector).screenshot();
}

function screenshotLayout() {
  const resultWidth = 450;
  const scale = resultWidth / 2000;
  const sourceWidth = Math.sqrt(2 * resultWidth * resultWidth * 1360 / 2000 / (1794 / 3024));
  const sourceX = 80;
  const sourceY = 405;
  const resultX = 1030;
  const resultY = [325, 325 + resultWidth * 1360 / 2000 + 44];
  const wizard = {x: sourceX + sourceWidth - 125, y: sourceY + sourceWidth * 1794 / 3024 - 150, width: 250};
  return {sourceX, sourceY, sourceWidth, resultWidth, resultX, scale, resultY, wizard,
    cards: [
      {sx: 132, sy: 575, sw: 375, sh: 100, px: 319, py: 695, ix: resultX, iy: resultY[0], scale},
      {sx: 344, sy: 575, sw: 850, sh: 100, px: 769, py: 695, ix: resultX, iy: resultY[1], scale},
    ],
    wand: {x: wizard.x + 227.7 * wizard.width / 278, y: wizard.y + 28.1 * wizard.width / 278},
  };
}

/** @param {import('playwright').Page} page */
async function arrangeScreenshot(page) {
  await page.locator('#screenshot').evaluate((slide, layout) => {
    const position = (element, x, y, width, height) => {
      Object.assign(element.style, {left: `${x}px`, top: `${y}px`});
      if (width) element.style.width = `${width}px`;
      if (height) element.style.height = `${height}px`;
    };
    const sourceScale = layout.sourceWidth / 760;
    position(slide.querySelector('.source-window'), layout.sourceX, layout.sourceY, layout.sourceWidth, layout.sourceWidth * 1794 / 3024);
    position(slide.querySelector('.capture-frame'), layout.sourceX + 440 * sourceScale, layout.sourceY + 117 * sourceScale, 280 * sourceScale, 183 * sourceScale);
    const labels = slide.querySelectorAll('.action');
    position(labels[0], layout.sourceX, layout.sourceY - 34);
    const results = slide.querySelectorAll('.window-cutout');
    [1360, 1360].forEach((height, index) => {
      position(results[index], layout.resultX, layout.resultY[index], layout.resultWidth, height * layout.scale);
      position(labels[index + 1], layout.resultX, layout.resultY[index] - 34);
    });
    position(slide.querySelector('.wizard'), layout.wizard.x, layout.wizard.y, layout.wizard.width);
  }, screenshotLayout());
}

/** @param {import('playwright').Page} page @param {Buffer} base @param {string} kind @returns {Promise<Buffer>} */
async function renderBeams(page, base, kind) {
  await page.addScriptTag({path: path.join(__dirname, 'components/beams.js')});
  const result = await page.evaluate(options => window.drawBeams(options), {
    url: 'data:image/png;base64,' + base.toString('base64'), kind,
    layout: kind === 'recording-menu' ? screenshotLayout() : undefined,
  });
  const image = PNG.sync.read(Buffer.from(result.split(',')[1], 'base64'));
  return PNG.sync.write(image, {colorType: 2});
}

/** @param {Buffer} actual @param {Buffer} expected @returns {number} */
function countDifferentPixels(actual, expected) {
  const a = PNG.sync.read(actual);
  const b = PNG.sync.read(expected);
  if (a.width !== b.width || a.height !== b.height) return a.width * a.height;
  let different = 0;
  for (let i = 0; i < a.data.length; i += 4) {
    if (!a.data.subarray(i, i + 4).equals(b.data.subarray(i, i + 4))) different++;
  }
  return different;
}

/** @returns {Promise<void>} */
async function main() {
  const strings = JSON.parse(fs.readFileSync(path.join(__dirname, 'locales', language + '.json'), 'utf8'));
  const directory = createOutputDirectory();
  const browser = await chromium.launch({headless: true});
  try {
    const page = await browser.newPage({viewport: {width: 1600, height: 1000}, deviceScaleFactor: 1.6});
    await page.addInitScript(copy => { window.imageStrings = copy; }, strings);
    let failures = 0;
    for (const job of listPages()) {
      let output = await renderLayout(page, job.source, job.selector, job.kind === 'recording-menu');
      if (job.kind) output = await renderBeams(page, output, job.kind);
      const destination = path.join(directory ?? referenceDirectory, job.output);
      if (options.write) {
        fs.writeFileSync(destination, output, {flag: 'wx'});
        console.log(`Wrote ${path.relative(appStore, destination)}`);
      } else {
        const different = countDifferentPixels(output, fs.readFileSync(destination));
        if (different) failures++;
        console.log(`${path.relative(appStore, destination)}: ${different} different pixels`);
      }
    }
    if (failures) process.exitCode = 1;
  } finally {
    await browser.close();
  }
}

main().catch(error => {console.error(error); process.exitCode = 1;});
