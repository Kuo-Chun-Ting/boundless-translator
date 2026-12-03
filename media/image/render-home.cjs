const fs = require('node:fs');
const path = require('node:path');
const {execFileSync} = require('node:child_process');
const {pathToFileURL} = require('node:url');
const {parseArgs} = require('node:util');
const {chromium} = require('playwright');

const siteImages = path.resolve(__dirname, '../../docs/assets/home');
const storeImages = path.resolve(__dirname, '../../app-store/image');

async function shortcutOutlines() {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({viewport: {width: 1600, height: 900}});
    await page.goto(pathToFileURL(path.join(__dirname, 'glass/home-shortcuts.html')).href);
    return await page.screenshot({omitBackground: true});
  } finally {
    await browser.close();
  }
}

function cropHomeImage(source, x, outlines) {
  // The store headings sit on this flat patch. Both crops below reproduce the
  // original English home JPEGs byte for byte before adding the shortcut outlines.
  const crop = 'drawbox=x=0:y=0:w=1600:h=440:c=0xf3f8ff:t=fill,' +
    `crop=2311:1300:${x}:300,scale=1600:900`;
  const filters = outlines
    ? ['-i', 'pipe:0', '-filter_complex', `[0:v]${crop}[base];[base][1:v]overlay=format=rgb`]
    : ['-vf', crop];
  return execFileSync('ffmpeg', [
    '-v', 'error', '-i', source, ...filters, '-frames:v', '1', '-pix_fmt', 'yuvj444p',
    '-q:v', '3', '-c:v', 'mjpeg', '-f', 'image2pipe', 'pipe:1',
  ], {input: outlines, maxBuffer: 8 * 1024 * 1024});
}

async function main() {
  const {values: {lang: requestedLanguage, source, write, out}} = parseArgs({options: {
    lang: {type: 'string', default: 'en'}, source: {type: 'string'},
    write: {type: 'boolean', default: false}, out: {type: 'string'},
  }});
  const [lang] = Intl.getCanonicalLocales(requestedLanguage);
  if (write !== Boolean(out)) throw Error('Use --write --out <new-directory> together.');
  if (out && fs.existsSync(out)) throw Error('Refusing to overwrite existing directory: ' + out);
  const suffix = lang === 'en' ? '' : '-' + lang.toLowerCase();
  const directory = source || path.join(storeImages, suffix.slice(1));
  const results = [
    ['dictionary', cropHomeImage(path.join(directory, '03-dictionary.png'), 168)],
    ['shortcuts', cropHomeImage(path.join(directory, '04-settings.png'), 125, await shortcutOutlines())],
  ];
  if (out) {
    fs.mkdirSync(path.dirname(path.resolve(out)), {recursive: true});
    fs.mkdirSync(out);
  }
  for (const [name, image] of results) {
    const filename = name + suffix + '.jpg';
    if (out) {
      fs.writeFileSync(path.join(out, filename), image, {flag: 'wx'});
      console.log('Wrote ' + path.join(out, filename));
    } else {
      const matches = image.equals(fs.readFileSync(path.join(siteImages, filename)));
      console.log(filename + (matches ? ' matches' : ' differs'));
      if (!matches) process.exitCode = 1;
    }
  }
}

main().catch(error => {console.error(error); process.exitCode = 1;});
