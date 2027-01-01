// Draws the pictures in the newsletter emails from art.json, into /email-art. Run it after changing art.json:
//   node automation/newsletter/draw_art.js        (needs Playwright)
// Email apps can't show the site's live drawings, so each one is saved as a picture. A banner is a sky, then
// things standing on the hill as name:how far across (0 to 1):size:how far up.
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const root = path.join(__dirname, '../..'), out = path.join(root, 'email-art');
const art = JSON.parse(fs.readFileSync(path.join(__dirname, 'art.json')));

function setup() {
  const A = window.pageArt, I = '#1d2433', P = '#fffdf8';
  // A few things only the emails need
  const more = {
    shoe: `<ellipse cx="100" cy="164" rx="88" ry="9" fill="rgba(29,36,51,.14)"/><path d="M24 70Q50 84 78 62Q100 98 142 108Q182 116 182 148H20Q12 104 24 70Z" fill="#e58f72"/><path d="M182 140V150Q182 162 170 162H30Q18 162 18 150V140Z" fill="${P}"/><path d="M24 70Q50 84 78 62L70 52Q46 66 28 58Z" fill="#c96f52"/><path d="M84 88l18-12M100 98l16-13M117 106l13-13" stroke="${P}" stroke-width="7" stroke-linecap="round"/><path d="M36 112q20 14 50 4" stroke="#f3c04f" stroke-width="9" fill="none" stroke-linecap="round"/>`,
    car: `<ellipse cx="100" cy="168" rx="92" ry="8" fill="rgba(29,36,51,.14)"/><path d="M46 100L62 62Q66 52 78 52H124Q134 52 140 60L164 100Z" fill="#5f9fc9"/><path d="M60 98L72 68H96V98ZM106 68H126L146 98H106Z" fill="#eaf4fa"/><path d="M12 116Q12 98 30 98H164Q190 102 190 126V146Q190 152 182 152H20Q12 152 12 144Z" fill="#5f9fc9"/><rect x="12" y="132" width="178" height="8" fill="#9fd3ec"/><circle cx="54" cy="152" r="19" fill="${I}"/><circle cx="150" cy="152" r="19" fill="${I}"/><circle cx="54" cy="152" r="8" fill="${P}"/><circle cx="150" cy="152" r="8" fill="${P}"/><circle cx="180" cy="118" r="7" fill="#fbe9a6"/>`,
    mug: `<ellipse cx="92" cy="180" rx="66" ry="8" fill="rgba(29,36,51,.14)"/><path d="M138 92Q180 88 176 122T134 152" fill="none" stroke="#9a8fd0" stroke-width="15"/><path d="M34 74H148V146Q148 178 116 178H66Q34 178 34 146Z" fill="#9a8fd0"/><ellipse cx="91" cy="74" rx="57" ry="13" fill="#cfc8ee"/><ellipse cx="91" cy="75" rx="46" ry="8" fill="#8f6a55"/><path d="M70 52q-12-12 0-24t0-20M104 52q-12-12 0-24t0-20" fill="none" stroke="${P}" stroke-width="8" stroke-linecap="round"/><path d="M91 150C64 130 72 108 91 120C110 108 118 130 91 150Z" fill="${P}"/>`,
    glass: `<ellipse cx="100" cy="186" rx="52" ry="7" fill="rgba(29,36,51,.14)"/><path d="M44 24H156L142 172Q140 184 128 184H72Q60 184 58 172Z" fill="#eaf4fa" opacity=".85"/><path d="M50 74Q76 62 100 74T150 74L141 166Q140 176 130 176H70Q60 176 59 166Z" fill="#9fd3ec"/><path d="M68 40L76 150" stroke="${P}" stroke-width="8" stroke-linecap="round"/>`,
    bottle: `<ellipse cx="100" cy="186" rx="44" ry="7" fill="rgba(29,36,51,.14)"/><rect x="82" y="14" width="36" height="28" rx="8" fill="#4f9a79"/><path d="M78 40H122Q142 54 142 78V168Q142 186 124 186H76Q58 186 58 168V78Q58 54 78 40Z" fill="#9fd3ec"/><path d="M58 104H142V168Q142 186 124 186H76Q58 186 58 168Z" fill="#5f9fc9"/><circle cx="100" cy="128" r="25" fill="#f3c04f"/><circle cx="92" cy="124" r="3.4" fill="${I}"/><circle cx="108" cy="124" r="3.4" fill="${I}"/><path d="M90 134q10 9 20 0" fill="none" stroke="${I}" stroke-width="4" stroke-linecap="round"/><rect x="70" y="64" width="9" height="40" rx="4" fill="${P}" opacity=".7"/>`,
    dog: `<ellipse cx="100" cy="186" rx="60" ry="8" fill="rgba(29,36,51,.14)"/><path d="M144 160Q182 158 178 120" fill="none" stroke="#c08a5e" stroke-width="13" stroke-linecap="round"/><ellipse cx="100" cy="148" rx="48" ry="38" fill="#c08a5e"/><ellipse cx="100" cy="156" rx="27" ry="27" fill="#ecd3ba"/><ellipse cx="78" cy="182" rx="17" ry="9" fill="#ecd3ba"/><ellipse cx="122" cy="182" rx="17" ry="9" fill="#ecd3ba"/><circle cx="100" cy="76" r="44" fill="#d19c70"/><ellipse cx="58" cy="76" rx="14" ry="33" fill="#8f6a55" transform="rotate(14 58 76)"/><ellipse cx="142" cy="76" rx="14" ry="33" fill="#8f6a55" transform="rotate(-14 142 76)"/><ellipse cx="100" cy="94" rx="21" ry="16" fill="#ecd3ba"/><ellipse cx="100" cy="86" rx="9" ry="6.5" fill="${I}"/><circle cx="83" cy="68" r="5" fill="${I}"/><circle cx="117" cy="68" r="5" fill="${I}"/><path d="M90 99q10 9 20 0" fill="none" stroke="${I}" stroke-width="4" stroke-linecap="round"/><path d="M30 34l-12-8M24 62H8M170 34l12-8M176 62h16" stroke="#5f9fc9" stroke-width="8" stroke-linecap="round"/>`,
  };
  const SKY = { dawn: ['#fbe9a6', '#f9d3b4', '#e6d3e6'], day: ['#bfe3f2', '#dcf0ee', '#fbf1cf'], dusk: ['#dcd3f2', '#f0d2d8', '#fbd9b4'], snow: ['#c4d8ea', '#dbe7f1', '#f3ecdf'], mint: ['#cdebd9', '#e6f1d8', '#fbeec0'], night: ['#4b5088', '#7a78b4', '#c3aed6'] };
  const HILL = { dawn: ['#cfc8ee', '#b9dcea', '#b8e4cc'], day: ['#c6e6c9', '#a9dcc0', '#8fcdad'], dusk: ['#c5b9e4', '#a9b9de', '#9fd3c4'], snow: ['#d3dfed', '#e6eef6', '#fffdf8'], mint: ['#b9dcea', '#a9dcc0', '#8fcdad'], night: ['#8d8cc4', '#7f97c0', '#79b3a5'] };
  const inner = n => (more[n] || A.thing(n).replace(/^<svg[^>]*>|<\/svg>$/g, ''));
  const has = n => more[n] || inner(n);
  const circle = (x, y, r, f, o = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" opacity="${o}"/>`;
  const cloud = (x, y, s, o = .95) => `<g fill="${P}" opacity="${o}">` + [[-.98, .1, .4], [-.5, -.2, .52], [.14, -.36, .64], [.74, -.08, .48], [1.12, .14, .36]].map(q => circle(x + q[0] * s, y + q[1] * s, q[2] * s, P)).join('') + `<rect x="${x - .98 * s}" y="${y}" width="${2.1 * s}" height="${.5 * s}"/></g>`;
  function hill(w, h, y, a, len, s, f) { let d = 'M0 ' + h; for (let i = 0; i <= 40; i++) { const x = w * i / 40; d += `L${x} ${y + a * Math.sin(x / len + s)}`; } return `<path d="${d}L${w} ${h}Z" fill="${f}"/>`; }
  const svg = (w, h, o) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="display:block">${o}</svg>`;

  window.banner = spec => {
    const w = 600, h = 250, [k, ...things] = spec.split(' '), q = SKY[k], g = HILL[k];
    let o = `<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${q[0]}"/><stop offset=".6" stop-color="${q[1]}"/><stop offset="1" stop-color="${q[2]}"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#s)"/>`;
    if (k === 'night') {
      for (const [x, y, r] of [[40, 40, 2], [96, 84, 1.6], [150, 30, 2.2], [238, 54, 1.6], [300, 24, 2], [372, 66, 1.6], [420, 30, 2.2], [566, 110, 2], [470, 96, 1.5], [20, 112, 1.5]]) o += circle(x, y, r, '#fff6dc');
      if (!spec.includes(' bed:')) o += circle(522, 58, 52, P, .12) + circle(522, 58, 28, '#fff1bf');
    } else {
      const low = k === 'dusk' || k === 'snow';
      o += circle(530, 62, 68, low ? P : '#fff3c4', .4) + circle(530, 62, 48, low ? P : '#feeaa8', .5) + circle(530, 62, 31, low ? '#fff6dc' : '#f9d976') + cloud(70, 50, 24) + cloud(428, 40, 17, .85);
    }
    o += hill(w, h, 156, 13, 92, 2, g[0]) + hill(w, h, 184, 11, 74, .6, g[1]);
    for (const t of things) {
      const [n, x, s, up] = t.split(':'), z = 196 * s;
      if (!has(n)) throw Error('No drawing called ' + n);
      o += `<svg x="${w * x - z / 2}" y="${h - 22 - z * .96 - (up || 0) * 130}" width="${z}" height="${z}" viewBox="0 0 200 200">${inner(n)}</svg>`;
    }
    return svg(w, h, o + hill(w, h, h - 24, 7, 80, 3.4, g[2]));
  };
  window.tile = (n, bg) => { if (!has(n)) throw Error('No drawing called ' + n); return svg(96, 96, `<rect width="96" height="96" fill="${bg}"/><svg x="9" y="9" width="78" height="78" viewBox="0 0 200 200">${inner(n)}</svg>`); };
  window.hills = () => {
    const w = 600, h = 110, put = (n, x, z, b) => `<svg x="${w * x - z / 2}" y="${h - b - z * .95}" width="${z}" height="${z}" viewBox="0 0 200 200">${inner(n)}</svg>`;
    return svg(w, h, `<rect width="${w}" height="${h}" fill="${P}"/>` + hill(w, h, 52, 9, 100, 1, '#cfc8ee') + hill(w, h, 68, 8, 86, 3, '#b9dcea') + put('tree', .1, 66, 20) + put('tree', .19, 46, 18) + put('house', .8, 56, 18) + put('pine', .9, 62, 16) + put('flowers', .5, 34, 10) + hill(w, h, 92, 5, 92, 0, '#b8e4cc'));
  };
}

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch(), page = await browser.newPage({ deviceScaleFactor: 2 });
  await page.setContent('<body style="margin:0"><div id="x" style="display:inline-block"></div>');
  for (const f of ['app/art.js', 'page-art.js']) await page.addScriptTag({ path: path.join(root, f) });
  await page.evaluate(setup);
  const save = async (name, fn, ...args) => {
    await page.evaluate(([fn, args]) => { document.getElementById('x').innerHTML = window[fn](...args); }, [fn, args]);
    await page.locator('#x').screenshot({ path: path.join(out, name + '.jpg'), type: 'jpeg', quality: 84 });
  };
  const only = process.argv[2];
  for (const [key, spec] of Object.entries(art.banners)) if (!only || key.startsWith(only)) await save(key, 'banner', spec);
  const tiles = ['#cdebd9', '#fbe9a6', '#cfe6f3', '#e2dcf5', '#fbd9c4'];
  for (const [i, n] of [...new Set(Object.values(art.links))].entries()) await save('thing-' + n, 'tile', n, tiles[i % 5]);
  await save('hills', 'hills');
  await browser.close();
})();
