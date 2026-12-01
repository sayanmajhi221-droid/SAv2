// Renders Srij Studio brand mockups (PNG) from the logo SVGs, using Playwright.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const url = p => 'file://' + path.join(ROOT, p);
const logo = n => url(`logo/svg/srij-studio-${n}.svg`);

const C = { terracotta: '#DC7350', clay: '#B4461F', ink: '#1C1510', cream: '#F5E9DD', sand: '#E8D5C2', stone: '#E4D8CB' };

// --- shared pieces ---------------------------------------------------------
const noise = (o = 0.08) => `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.35 0 0 0 0 0.28 0 0 0 0 0.22 0 0 0 ${o} 0'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>`)}")`;

// Blurred palm-frond shadows, generated procedurally
function frond(x, y, len, angle, scale = 1) {
  let leaves = '';
  for (let i = 0; i < 15; i++) {
    const t = i / 15, px = t * len, py = -Math.sin(t * Math.PI * 0.9) * len * 0.12;
    const l = (1 - t * 0.6) * 190 * scale, w = 9 * scale * (1 - t * 0.4);
    for (const side of [-1, 1]) {
      const rot = side * (48 + t * 22);
      leaves += `<ellipse cx="${px + Math.cos(rot * Math.PI / 180) * l / 2}" cy="${py + Math.sin(rot * Math.PI / 180) * l / 2}" rx="${l / 2}" ry="${w}" transform="rotate(${rot} ${px + Math.cos(rot * Math.PI / 180) * l / 2} ${py + Math.sin(rot * Math.PI / 180) * l / 2})"/>`;
    }
  }
  return `<g transform="translate(${x} ${y}) rotate(${angle})"><path d="M0 0 Q${len / 2} ${-len * 0.12} ${len} 0" stroke="currentColor" stroke-width="${4 * scale}" fill="none"/>${leaves}</g>`;
}
const palms = (w, h, fronds, blur = 14, op = 0.32) =>
  `<svg class="palms" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="position:absolute;inset:0;pointer-events:none;mix-blend-mode:multiply;opacity:${op};color:#6a5240">
   <defs><filter id="b"><feGaussianBlur stdDeviation="${blur}"/></filter></defs>
   <g filter="url(#b)" fill="#6a5240">${fronds.map(f => frond(...f)).join('')}</g></svg>`;

const base = (w, h, body, extraCss = '') => `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:'Instrument Serif';src:url('${url('fonts/instrument-serif-latin-400-normal.woff2')}')}
@font-face{font-family:'Instrument Serif';font-style:italic;src:url('${url('fonts/instrument-serif-latin-400-italic.woff2')}')}
@font-face{font-family:Jost;font-weight:300;src:url('${url('fonts/jost-latin-300-normal.woff2')}')}
@font-face{font-family:Jost;font-weight:400;src:url('${url('fonts/jost-latin-400-normal.woff2')}')}
@font-face{font-family:Jost;font-weight:500;src:url('${url('fonts/jost-latin-500-normal.woff2')}')}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:${w}px;height:${h}px;overflow:hidden}
body{position:relative;font-family:Jost,sans-serif;color:${C.ink}}
.serif{font-family:'Instrument Serif',serif;font-weight:400}
.fit{object-fit:contain;max-width:90%;min-width:0;min-height:0}
.caps{text-transform:uppercase;letter-spacing:.32em;font-weight:500}
.grain::after{content:'';position:absolute;inset:0;background:${noise()};pointer-events:none}
${extraCss}</style></head><body>${body}</body></html>`;

// --- scenes ----------------------------------------------------------------
const W = 1800, H = 1200;
const scenes = {};

// 1. Business cards on travertine
scenes['01-business-cards'] = base(W, H, `
<div class="grain" style="position:absolute;inset:0;background:
  radial-gradient(ellipse at 20% 10%, #F1E7DB 0%, transparent 60%),
  linear-gradient(115deg,#E6D9CB 0%,#DCCDBD 45%,#E8DCCF 100%)"></div>
${palms(W, H, [[-120, 120, 900, 18, 1.3], [1950, 980, 950, 200, 1.4], [1500, -80, 700, 140, 1]], 8, 0.28)}
<div class="card" style="left:330px;top:250px;transform:rotate(-8deg);background:${C.cream}">
  <img src="${logo('01-primary-full-colour')}" style="height:330px;position:absolute;left:50%;top:50%;transform:translate(-50%,-50%)">
</div>
<div class="card" style="left:860px;top:520px;transform:rotate(6deg);background:${C.terracotta};color:${C.cream};padding:70px 80px">
  <img src="${logo('05-mono-cream-on-terracotta')}" style="height:120px;position:absolute;right:62px;top:50px">
  <div style="position:absolute;left:80px;bottom:78px">
    <div class="serif" style="font-size:54px;line-height:1">Founder Name</div>
    <div class="caps" style="font-size:15px;margin-top:14px;opacity:.85">Principal Interior Designer</div>
    <div style="font-size:19px;margin-top:34px;line-height:1.7;font-weight:400">+91 98XXX XXXXX<br>hello@srijstudio.in<br>srijstudio.in</div>
  </div>
</div>`, `.card{position:absolute;width:640px;height:414px;border-radius:6px;overflow:hidden;
  box-shadow:0 2px 3px rgba(60,35,20,.18),0 30px 60px -10px rgba(60,35,20,.35),0 60px 120px -30px rgba(60,35,20,.25)}
  .card::after{content:'';position:absolute;inset:0;background:${noise(0.1)}}`);

// 2. Wall signage with palm shadows (like the approved presentation)
scenes['02-wall-signage'] = base(W, H, `
<div class="grain" style="position:absolute;inset:0;background:linear-gradient(100deg,#F3E4D6,#F6EADF 55%,#EEDCCB)"></div>
<div style="position:absolute;left:0;right:0;bottom:0;height:150px;background:linear-gradient(#CDB9A5,#BBA48E)"></div>
<div style="position:absolute;left:0;right:0;bottom:150px;height:18px;background:#E9DACA;box-shadow:0 4px 10px rgba(80,50,30,.2)"></div>
<img src="${logo('01-primary-full-colour')}" style="position:absolute;left:50%;top:90px;height:830px;transform:translateX(-50%);
  filter:drop-shadow(10px 14px 10px rgba(70,40,20,.28)) drop-shadow(2px 3px 2px rgba(70,40,20,.25))">
${palms(W, H, [[-150, 80, 1000, 22, 1.5], [-60, 700, 800, -12, 1.2], [1980, 300, 950, 170, 1.4], [1900, 1100, 800, 210, 1.2]], 9, 0.34)}
<div style="position:absolute;inset:0;background:linear-gradient(90deg,rgba(255,240,220,.18),transparent 40%,rgba(90,55,30,.10))"></div>`);

// 3. Stationery flat lay
const lines = (n, w = 100) => Array.from({ length: n }, (_, i) => `<div style="height:7px;border-radius:4px;background:#D9CBBD;margin:16px 0;width:${i === n - 1 ? 55 : w - (i * 7) % 18}%"></div>`).join('');
scenes['03-stationery'] = base(W, H, `
<div class="grain" style="position:absolute;inset:0;background:linear-gradient(135deg,#D9C6B2,#CDB7A1)"></div>
${palms(W, H, [[1950, -100, 1100, 150, 1.6], [-200, 1250, 900, -30, 1.3]], 9, 0.3)}
<div class="sheet" style="left:170px;top:90px;width:690px;height:976px;transform:rotate(-3deg);padding:80px 76px">
  <img src="${logo('04-mono-ink')}" style="height:92px">
  <div style="margin-top:110px">${lines(4)}</div><div style="margin-top:46px">${lines(6)}</div><div style="margin-top:46px">${lines(3)}</div>
  <div style="position:absolute;left:76px;right:76px;bottom:62px;border-top:1px solid ${C.terracotta};padding-top:18px;display:flex;justify-content:space-between;font-size:13px;letter-spacing:.18em;text-transform:uppercase;color:#6d5b4d">
    <span>srijstudio.in</span><span>hello@srijstudio.in</span><span>+91 98XXX XXXXX</span></div>
</div>
<div class="sheet" style="left:930px;top:150px;width:720px;height:440px;transform:rotate(4deg);background:${C.terracotta}">
  <img src="${logo('05-mono-cream-on-terracotta')}" style="height:150px;position:absolute;left:60px;top:56px">
  <div style="position:absolute;right:70px;bottom:70px;width:250px">${'<div style="height:6px;border-radius:3px;background:rgba(245,233,221,.55);margin:14px 0"></div>'.repeat(3)}</div>
</div>
<div class="sheet" style="left:990px;top:660px;width:560px;height:300px;transform:rotate(-5deg);padding:56px">
  <img src="${logo('06-wordmark-terracotta')}" style="height:84px">
  <div class="serif" style="font-size:40px;margin-top:40px;font-style:italic;color:#4a3b31">With compliments.</div>
</div>
<div style="position:absolute;left:1580px;top:700px;width:120px;height:120px;background:${C.clay};transform:rotate(12deg);box-shadow:0 20px 40px -10px rgba(60,30,15,.5)"></div>
<div style="position:absolute;left:1420px;top:1000px;width:150px;height:150px;border-radius:50%;background:${C.cream};box-shadow:0 20px 40px -10px rgba(60,30,15,.4)"></div>
<div style="position:absolute;left:1600px;top:950px;width:380px;height:14px;border-radius:7px;background:linear-gradient(90deg,#9C7A45,#E3C68C,#9C7A45);transform:rotate(-28deg);box-shadow:0 12px 18px rgba(50,30,10,.4)"></div>`,
  `.sheet{position:absolute;background:#FBF4EC;box-shadow:0 2px 3px rgba(60,35,20,.15),0 30px 60px -15px rgba(60,35,20,.4)}
   .sheet::after{content:'';position:absolute;inset:0;background:${noise(0.08)};pointer-events:none}`);

// 4. Website hero in a browser frame
scenes['04-website-hero'] = base(W, H, `
<div style="position:absolute;inset:0;background:linear-gradient(160deg,#2A211B,#16110D)"></div>
<div style="position:absolute;left:110px;top:90px;width:1580px;height:1020px;border-radius:16px;overflow:hidden;background:${C.cream};box-shadow:0 50px 120px rgba(0,0,0,.55)">
  <div style="height:52px;background:#EADCCD;display:flex;align-items:center;padding:0 22px;gap:10px">
    <i style="width:14px;height:14px;border-radius:50%;background:#D7C3B0"></i><i style="width:14px;height:14px;border-radius:50%;background:#D7C3B0"></i><i style="width:14px;height:14px;border-radius:50%;background:#D7C3B0"></i>
    <div style="margin-left:24px;flex:0 0 520px;height:30px;border-radius:15px;background:#F6ECE2;font-size:15px;color:#8a7766;display:flex;align-items:center;padding-left:18px">srijstudio.in</div></div>
  <div class="grain" style="position:absolute;top:52px;left:0;right:0;bottom:0">
    <nav style="display:flex;align-items:center;justify-content:space-between;padding:34px 80px">
      <img src="${logo('04-mono-ink')}" style="height:62px">
      <div style="display:flex;gap:46px;font-size:15px" class="caps"><span>Projects</span><span>Services</span><span>Studio</span><span>Journal</span></div>
      <span style="font-size:15px;border:1px solid ${C.ink};padding:14px 26px;border-radius:40px" class="caps">Contact</span></nav>
    <div style="position:absolute;left:80px;top:250px;width:760px">
      <div class="caps" style="font-size:15px;color:${C.clay}">Residential Interior Design</div>
      <h1 class="serif" style="font-size:126px;line-height:.95;margin-top:28px;letter-spacing:-.01em">Homes, designed<br>with <em style="color:${C.terracotta}">intent.</em></h1>
      <p style="font-size:21px;line-height:1.6;font-weight:300;margin-top:36px;max-width:560px;color:#4a3b31">Bold, warm, deeply personal living spaces — from first sketch to the final cushion.</p>
      <div style="display:flex;gap:22px;margin-top:46px;align-items:center">
        <span class="caps" style="background:${C.terracotta};color:${C.cream};font-size:14px;padding:22px 38px;border-radius:40px">Book a consultation</span>
        <span class="caps" style="font-size:14px;border-bottom:1px solid ${C.ink};padding-bottom:6px">View projects</span></div>
    </div>
    <div style="position:absolute;right:90px;top:150px;width:560px;height:780px;border-radius:280px 280px 0 0;overflow:hidden;
      background:linear-gradient(175deg,#E99A74 0%,${C.terracotta} 45%,#B85A38 100%)">
      <div style="position:absolute;left:70px;right:70px;top:110px;height:440px;border-radius:210px 210px 0 0;background:linear-gradient(180deg,#FBE9D6,#F3D3B6);opacity:.9;box-shadow:inset 0 -30px 60px rgba(180,80,40,.3)"></div>
      <div style="position:absolute;left:0;right:0;bottom:0;height:230px;background:linear-gradient(#A84F31,#8E3F25)"></div>
      <div style="position:absolute;left:150px;bottom:150px;width:260px;height:120px;border-radius:60px 60px 14px 14px;background:${C.cream};box-shadow:0 18px 30px rgba(60,20,10,.35)"></div>
      <div style="position:absolute;left:165px;bottom:120px;width:230px;height:40px;border-radius:10px;background:#E8D5C2"></div>
      ${palms(560, 780, [[620, 80, 600, 160, 0.9], [-60, 300, 500, -10, 0.8]], 6, 0.35)}
    </div>
    <img src="${logo('07-icon-cream')}" style="position:absolute;right:600px;bottom:60px;height:120px;border-radius:50%;box-shadow:0 14px 30px rgba(60,30,15,.25)">
  </div>
</div>`);

// 5. Instagram profile on a phone
const post = (bg, inner) => `<div style="aspect-ratio:1;background:${bg};position:relative;overflow:hidden">${inner}</div>`;
const quote = (t, bg, fg) => post(bg, `<div class="serif" style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;text-align:center;font-size:30px;line-height:1.05;color:${fg};padding:16px"><div>${t}</div></div>`);
scenes['05-instagram'] = base(W, H, `
<div class="grain" style="position:absolute;inset:0;background:linear-gradient(120deg,${C.terracotta},#C9603D)"></div>
${palms(W, H, [[-100, 150, 1000, 15, 1.5], [1950, 1000, 1000, 200, 1.4]], 9, 0.3)}
<div style="position:absolute;left:150px;top:300px;width:620px;color:${C.cream}">
  <div class="caps" style="font-size:17px;opacity:.85">Social presence</div>
  <div class="serif" style="font-size:96px;line-height:.95;margin-top:22px">A feed that<br>feels like <em>home.</em></div>
  <p style="font-size:22px;font-weight:300;margin-top:30px;line-height:1.6;opacity:.9">Arch-cropped project shots, warm quotes and the clay-tile mark, posted in a steady rhythm of terracotta, cream and ink.</p>
</div>
<div style="position:absolute;left:960px;top:60px;width:560px;height:1100px;border-radius:70px;background:#111;padding:18px;box-shadow:0 50px 100px rgba(60,20,5,.5)">
 <div style="width:100%;height:100%;border-radius:54px;overflow:hidden;background:#FFFDF9;position:relative">
  <div style="position:absolute;top:16px;left:50%;transform:translateX(-50%);width:150px;height:38px;border-radius:20px;background:#111"></div>
  <div style="padding:80px 26px 0;font-size:17px">
    <div style="font-weight:500;font-size:20px">srij.studio</div>
    <div style="display:flex;align-items:center;gap:30px;margin-top:22px">
      <img src="${logo('07-icon-cream')}" style="width:116px;height:116px;border-radius:50%;border:3px solid ${C.terracotta}">
      <div style="display:flex;gap:28px;text-align:center"><div><b>148</b><br>posts</div><div><b>12.4k</b><br>followers</div><div><b>310</b><br>following</div></div></div>
    <div style="margin-top:16px;line-height:1.45"><b>Srij Studio</b><br>Residential interior design<br>Homes, designed with intent.<br><span style="color:#8a5a3c">srijstudio.in</span></div>
    <div style="display:flex;gap:8px;margin-top:16px"><div style="flex:1;text-align:center;background:#EFE6DC;border-radius:8px;padding:9px;font-weight:500">Follow</div><div style="flex:1;text-align:center;background:#EFE6DC;border-radius:8px;padding:9px;font-weight:500">Message</div></div>
  </div>
  <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:3px;margin-top:20px">
    ${post(C.cream, `<img src="${logo('01-primary-full-colour')}" style="position:absolute;left:50%;top:50%;height:80%;transform:translate(-50%,-50%)">`)}
    ${quote('Homes,<br>made <em>yours.</em>', C.ink, C.cream)}
    ${post(C.terracotta, `<div style="position:absolute;left:22%;right:22%;top:18%;bottom:0;border-radius:100px 100px 0 0;background:${C.cream}"></div><div style="position:absolute;left:44%;top:34%;width:12%;aspect-ratio:1;background:${C.clay}"></div>`)}
    ${quote('Bold spaces.<br><em>Warm</em> homes.', C.terracotta, C.cream)}
    ${post(C.sand, `<div style="position:absolute;inset:0;display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;padding:20px">${[C.terracotta, C.clay, C.ink, C.cream, C.sand, '#F0DFCF'].map(c => `<div style="background:${c};border-radius:4px;box-shadow:0 2px 4px rgba(0,0,0,.08)"></div>`).join('')}</div>`)}
    ${post(C.cream, `<img src="${logo('07-icon-cream')}" style="width:100%">`)}
    ${quote('<span style="font-size:20px;font-family:Jost;letter-spacing:.2em">BEFORE / AFTER</span>', '#D9C6B2', C.ink)}
    ${post(C.terracotta, `<img src="${logo('08-icon-terracotta')}" style="width:100%">`)}
    ${quote('The <em>arch</em><br>edit', C.cream, C.clay)}
  </div>
 </div></div>`);

// 6. Brand board for client presentation
const sw = (name, hex, fg, sub) => `<div style="background:${hex};color:${fg};padding:26px;display:flex;flex-direction:column;justify-content:flex-end;border-radius:6px;${hex === C.cream ? 'box-shadow:inset 0 0 0 1px #E0CFBD' : ''}">
  <div class="serif" style="font-size:34px">${name}</div><div style="font-size:15px;letter-spacing:.12em;margin-top:6px;opacity:.85">${hex.toUpperCase()} · ${sub}</div></div>`;
scenes['06-brand-board'] = base(W, H, `
<div class="grain" style="position:absolute;inset:0;background:#FBF5EE"></div>
<div style="position:absolute;inset:60px;display:grid;grid-template-columns:620px minmax(0,1fr);grid-template-rows:minmax(0,1fr);gap:40px">
  <div style="background:${C.cream};border-radius:8px;position:relative;overflow:hidden">
    ${palms(620, 1080, [[700, 60, 700, 160, 1], [-80, 900, 600, -20, 0.9]], 7, 0.28)}
    <img src="${logo('01-primary-full-colour')}" style="position:absolute;left:50%;top:46%;width:470px;transform:translate(-50%,-50%)">
    <div class="caps" style="position:absolute;left:40px;bottom:36px;font-size:13px;color:#7b6656">Primary logo</div>
  </div>
  <div style="display:grid;grid-template-rows:auto 300px minmax(0,1fr);gap:34px;min-height:0">
    <div style="display:flex;justify-content:space-between;align-items:flex-end;border-bottom:1px solid #DCCAB8;padding-bottom:22px">
      <div><div class="caps" style="font-size:14px;color:${C.clay}">Brand identity · 2026</div><div class="serif" style="font-size:78px;line-height:1;margin-top:10px">Srij Studio</div></div>
      <div class="serif" style="font-size:34px;font-style:italic;color:#6d5848">Homes, designed with intent.</div></div>
    <div style="display:grid;grid-template-columns:1.4fr repeat(4,minmax(0,1fr));gap:14px">
      ${sw('Terracotta', C.terracotta, C.cream, 'Primary')}${sw('Fired Clay', C.clay, C.cream, 'Accent')}${sw('Ink', C.ink, C.cream, 'Text')}${sw('Cream', C.cream, C.ink, 'Base')}${sw('Sand', C.sand, C.ink, 'Surface')}</div>
    <div style="display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:34px;min-height:0">
      <div style="background:#fff;border-radius:8px;padding:34px 40px;box-shadow:0 1px 0 #EADBCB">
        <div class="caps" style="font-size:13px;color:#7b6656">Typography</div>
        <div class="serif" style="font-size:96px;line-height:1;margin-top:14px">Aa <em style="color:${C.terracotta}">Aa</em></div>
        <div style="font-size:19px;margin-top:8px"><b style="font-weight:500">Instrument Serif</b> — headlines, quotes</div>
        <div style="font-size:48px;font-weight:300;margin-top:26px;letter-spacing:.02em">Aa Bb 123</div>
        <div style="font-size:19px;margin-top:6px"><b style="font-weight:500">Jost</b> — body, navigation, labels (caps +320)</div>
      </div>
      <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));grid-template-rows:repeat(2,minmax(0,1fr));gap:14px;min-height:0">
        <div style="background:${C.ink};border-radius:8px;display:flex;align-items:center;justify-content:center"><img src="${logo('03-reversed-on-ink')}" class="fit" style="height:82%"></div>
        <div style="background:#fff;border-radius:8px;display:flex;align-items:center;justify-content:center"><img src="${logo('04-mono-ink')}" class="fit" style="width:78%;height:70%"></div>
        <div style="background:${C.terracotta};border-radius:8px;display:flex;align-items:center;justify-content:center"><img src="${logo('05-mono-cream-on-terracotta')}" class="fit" style="width:82%;height:72%"></div>
        <div style="background:${C.cream};border-radius:8px;display:flex;align-items:center;justify-content:center;gap:22px">
          <img src="${logo('07-icon-cream')}" style="width:120px;height:120px;border-radius:12px;box-shadow:0 0 0 1px #E0CFBD"><img src="${logo('07-icon-cream')}" style="width:48px;height:48px;border-radius:7px;box-shadow:0 0 0 1px #E0CFBD"></div>
      </div>
    </div>
  </div>
</div>`);

(async () => {
  const out = path.join(ROOT, 'mockups'); fs.mkdirSync(out, { recursive: true });
  const tmp = path.join(ROOT, 'tools', '.tmp'); fs.mkdirSync(tmp, { recursive: true });
  const b = await chromium.launch(); const page = await b.newPage({ viewport: { width: W, height: H } });
  for (const [name, html] of Object.entries(scenes)) {
    const f = path.join(tmp, name + '.html'); fs.writeFileSync(f, html);
    await page.goto('file://' + f); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(out, `srij-studio-mockup-${name}.png`) });
  }
  await b.close(); fs.rmSync(tmp, { recursive: true });
  console.log('built', Object.keys(scenes).length, 'mockups');
})();
