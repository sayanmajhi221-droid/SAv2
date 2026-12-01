// Builds Srij Studio logo SVGs + PNGs from the vector-traced glyphs of the approved logo.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const P = fs.readFileSync(path.join(__dirname, 'glyph-paths.txt'), 'utf8').split('\n');
const C = { terracotta: '#DC7350', clay: '#B4461F', ink: '#1C1510', cream: '#F5E9DD', sand: '#E8D5C2' };
const G = 'transform="scale(0.25) translate(0,4096) scale(0.1,-0.1)"';
const word = i => `<path d="${P[i]}"/>`;
const SRIJ = [0, 1, 2, 3].map(word).join('');
const STUDIO = [4, 6, 7, 8, 9, 5].map(word).join('');
const ARCH = 'M477 926 V372 A283 283 0 0 1 1043 372 V926 Z';
const TILE = '<rect x="937" y="374" width="44" height="44"/>';

function lockup({ arch = C.terracotta, letters = C.ink, tile = C.clay, studio = letters, bg = null, showArch = true, vb = '340 50 810 920' }) {
  const [x, y, w, h] = vb.split(' ').map(Number);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${w}" height="${h}">` +
    (bg ? `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${bg}"/>` : '') +
    (showArch ? `<path d="${ARCH}" fill="${arch}"/>` : '') +
    `<g fill="${letters}" ${G}>${SRIJ}</g><g fill="${studio}" ${G}>${STUDIO}</g>` +
    `<g fill="${tile}">${TILE}</g></svg>`;
}
// Icon: arch + initial "s" with the clay tile hanging above it like a lamp
function icon({ bg = C.cream, arch = C.terracotta, letter = C.ink, tile = C.clay, transparent = false }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="1000" height="1000">` +
    (transparent ? '' : `<rect width="1000" height="1000" fill="${bg}"/>`) +
    `<path d="M300 860 V350 A200 200 0 0 1 700 350 V860 Z" fill="${arch}"/>` +
    `<rect x="473" y="300" width="54" height="54" fill="${tile}"/>` +
    `<g transform="translate(500 625) scale(1.22) translate(-506 -583)">` +
    `<g fill="${letter}" ${G}>${word(0)}</g></g></svg>`;
}

const variants = {
  '01-primary-full-colour': lockup({}),
  '02-primary-on-cream': lockup({ bg: C.cream }),
  '03-reversed-on-ink': lockup({ bg: C.ink, letters: C.cream, tile: C.clay }),
  '04-mono-ink': lockup({ arch: 'none', letters: C.ink, tile: C.ink, showArch: false, vb: '360 330 770 560' }),
  '05-mono-cream-on-terracotta': lockup({ bg: C.terracotta, showArch: false, letters: C.cream, tile: C.cream, vb: '300 300 890 640' }),
  '06-wordmark-terracotta': lockup({ showArch: false, letters: C.terracotta, tile: C.clay, vb: '360 330 770 560' }),
  '07-icon-cream': icon({}),
  '08-icon-terracotta': icon({ bg: C.terracotta, arch: C.cream, letter: C.ink, tile: C.clay }),
  '09-icon-transparent': icon({ transparent: true }),
};

(async () => {
  const svgDir = path.join(ROOT, 'logo', 'svg'), pngDir = path.join(ROOT, 'logo', 'png');
  fs.mkdirSync(svgDir, { recursive: true }); fs.mkdirSync(pngDir, { recursive: true });
  const b = await chromium.launch(); const page = await b.newPage();
  for (const [name, svg] of Object.entries(variants)) {
    fs.writeFileSync(path.join(svgDir, `srij-studio-${name}.svg`), svg);
    const [, , w, h] = svg.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number);
    const scale = 2400 / Math.max(w, h);
    await page.setViewportSize({ width: Math.round(w * scale), height: Math.round(h * scale) });
    await page.setContent(`<html><body style="margin:0;background:transparent">${svg.replace(/width="[\d.]+" height="[\d.]+"/, 'width="100%" height="100%"')}</body></html>`);
    await page.addStyleTag({ content: 'html,body{width:100%;height:100%;overflow:hidden} svg{display:block}' });
    await page.screenshot({ path: path.join(pngDir, `srij-studio-${name}.png`), omitBackground: true });
  }
  await b.close();
  console.log('built', Object.keys(variants).length, 'logo variants');
})();
