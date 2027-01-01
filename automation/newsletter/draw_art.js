// Draws the pictures in the newsletter emails from art.json, into /email-art. Run it after changing art.json:
//   node automation/newsletter/draw_art.js        (needs Playwright)
// Email apps can't show the site's live drawings, so each one is saved as a picture. A banner is a sky, a
// landscape, then at most a small thing or two standing in it, as name:how far across (0 to 1):size:how far up.
// The landscape is the picture: no smiling suns, hearts or stars on things, since Bob asked for less cutesy.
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
  more.sun = `<circle cx="100" cy="100" r="78" fill="#fbe9a6"/><circle cx="100" cy="100" r="50" fill="#f3c04f"/>`;
  more.star = `<path d="M100 14Q106 94 186 100Q106 106 100 186Q94 106 14 100Q94 94 100 14Z" fill="#f3c04f"/>`;
  more.cards = A.thing('cards').replace(/^<svg[^>]*>|<\/svg>$/g, '') + '<circle cx="130" cy="104" r="20" fill="#9fd3ec"/><circle cx="130" cy="104" r="10" fill="#5f9fc9"/>';
  const SKY = { dawn: ['#f6d58e', '#f5c3a0', '#dcc3da'], day: ['#8fc6df', '#c3e2e6', '#f6ecca'], dusk: ['#9d94cf', '#dcaecb', '#f8cba3'], snow: ['#a3bcd6', '#c9dae8', '#f0e7da'], rain: ['#90a6bb', '#b7c9d3', '#dbe4df'], mint: ['#a3d3c8', '#d3e8cf', '#f9ebbd'], night: ['#2f3566', '#5d5f9c', '#b09fcc'] };
  // far to near, then the trees and the water
  const LAND = { dawn: ['#c3b1d8', '#a59cc9', '#8fb7c9', '#7fb59a', '#4f8f78', '#a9c9dc'], day: ['#a9c8d8', '#8bb5c6', '#8cc4a2', '#69ad88', '#3f8468', '#7fb9d8'], dusk: ['#a892c8', '#8a7db8', '#7288b4', '#5c9690', '#3c6f70', '#a9a3d6'], snow: ['#b7c8dc', '#a3b9d2', '#dbe6f0', '#fbfaf6', '#6c998f', '#a9c6de'], rain: ['#a3b5c2', '#8ea6b3', '#87b09f', '#6a9a87', '#46786a', '#8fb0c6'], mint: ['#a5cbd0', '#87b9bd', '#90c7a6', '#6bb08c', '#3f8468', '#8fc8d4'], night: ['#5f5f9c', '#4c5089', '#47608c', '#3d6a76', '#274b58', '#5a71ac'] };
  const strip = [ // little hearts and stars, smiles, sleepy or wagging marks, and a window, lights and a moon that don't belong outdoors
    /<path d="M[-\d.]+ [-\d.]+C[^C"]+C[^C"]+Z" fill="(#e88f8f|#fffdf8|#e58f72)"\/>/g, /<path d="[^"]*" fill="[^"]*" stroke="[^"]*" stroke-width="[^"]*" stroke-linejoin="round"\/>/g,
    /<path d="M(92 91|90 99)[^>]*>/g, /<path d="M30 34l-12[^>]*>/g, /<path d="M128 24a24[^>]*>/g, /<path d="M12 38Q56[^>]*>|<circle cx="\d+" cy="(43|53|55)" r="7"[^>]*>/g, /<rect x="108" y="16" width="74"[^>]*>|<path d="M145 16V108[^>]*>/g, /<path d="M128 60h18[^>]*>/g, /<circle cx="100" cy="128" r="25"[^>]*>|<circle cx="(92|108)" cy="124"[^>]*>|<path d="M90 134q10[^>]*>/g];
  const inner = n => strip.reduce((s, r) => s.replace(r, ''), more[n] || A.thing(n).replace(/^<svg[^>]*>|<\/svg>$/g, ''));
  const has = n => inner(n);
  const circle = (x, y, r, f, o = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" opacity="${o}"/>`;
  const cloud = (x, y, s, o = .95, f = P) => `<g fill="${f}" opacity="${o}">` + [[-.98, .1, .4], [-.5, -.2, .52], [.14, -.36, .64], [.74, -.08, .48], [1.12, .14, .36]].map(q => `<circle cx="${x + q[0] * s}" cy="${y + q[1] * s}" r="${q[2] * s}"/>`).join('') + `<rect x="${x - .98 * s}" y="${y}" width="${2.1 * s}" height="${.5 * s}"/></g>`;
  const rnd = i => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const at = (x, y, a, len, s) => y + a * Math.sin(x / len + s);
  function hill(w, h, y, a, len, s, f) { let d = 'M0 ' + h; for (let i = 0; i <= 40; i++) { const x = w * i / 40; d += `L${x} ${at(x, y, a, len, s)}`; } return `<path d="${d}L${w} ${h}Z" fill="${f}"/>`; }
  const pine = (x, y, s, f) => `<path d="M${x} ${y - s}L${x + s * .2} ${y - s * .58}H${x + s * .11}L${x + s * .27} ${y - s * .3}H${x + s * .15}L${x + s * .33} ${y}H${x - s * .33}L${x - s * .15} ${y - s * .3}H${x - s * .27}L${x - s * .11} ${y - s * .58}H${x - s * .2}Z" fill="${f}"/>`;
  const range = (pts, h, f, lit) => `<path d="M0 ${h}L${pts.map(p => p.join(' ')).join('L')}L600 ${h}Z" fill="${f}"/>` + pts.map((p, i) => i % 2 && pts[i + 1] ? `<path d="M${p[0]} ${p[1]}L${pts[i + 1].join(' ')}L${p[0] - 14} ${pts[i + 1][1] + 8}L${p[0] + 10} ${p[1] + 34}Z" fill="${lit}" opacity=".45"/>` : '').join('');
  const svg = (w, h, o) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="display:block">${o}</svg>`;

  window.banner = (spec, seed) => {
    const w = 600, h = 250, [k, land, ...things] = spec.split(' '), q = SKY[k], g = LAND[k], R = i => rnd(seed * 31 + i);
    const sx = 400 + 110 * R(1), sy = land === 'clouds' ? 70 : 62 + 26 * R(2), wet = k === 'rain';
    let o = `<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${q[0]}"/><stop offset=".55" stop-color="${q[1]}"/><stop offset=".85" stop-color="${q[2]}"/></linearGradient><radialGradient id="g"><stop offset="0" stop-color="#fff3c4" stop-opacity=".85"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></radialGradient></defs><rect width="${w}" height="${h}" fill="url(#s)"/>`;
    if (k === 'night') for (let i = 0; i < 34; i++) o += circle(w * R(i + 10), 130 * R(i + 60), .7 + 1.1 * R(i + 90), '#fff6dc', .5 + .5 * R(i + 30));
    if (!wet) o += `<circle cx="${sx}" cy="${sy}" r="${k === 'night' ? 70 : 105}" fill="url(#g)" opacity="${k === 'night' ? .5 : 1}"/>` + circle(sx, sy, 21, k === 'dusk' || k === 'snow' || k === 'night' ? '#fff3d2' : '#fbe08f');
    if (k === 'night' || wet) { if (wet) o += cloud(110, 52, 46, .75, '#dfe6ec') + cloud(330, 40, 56, .9, '#eef1f3') + cloud(520, 58, 48, .7, '#dfe6ec'); }
    else for (let i = 0; i < 3; i++) o += `<rect x="${(w * .36 * i + 170 * R(i + 3)) - 60}" y="${26 + 64 * R(i + 6)}" width="${90 + 90 * R(i + 9)}" height="${7 + 4 * R(i)}" rx="5" fill="${P}" opacity=".5"/>`;
    const peaks = (up, f, lit) => range([[0, 168 - up * .3], [70 + 50 * R(20), 128 - up], [190, 166], [270 + 50 * R(21), 112 - up], [420, 168], [500 + 40 * R(22), 126 - up], [600, 160]], h, f, lit);
    const woods = (y, a, len, s, n, z, f) => { let t = ''; for (let i = 0; i < n; i++) { const x = w * (i + .2 + .6 * R(i + 200 + n)) / n; t += pine(x, at(x, y, a, len, s) + 4, z * (.65 + .6 * R(i + 150 + n)), f); } return t; };
    const front = 206, base = x => at(x, front, 7, 120, seed);
    let nearTrees = '';
    if (land === 'peaks') o += peaks(0, g[0], P) + hill(w, h, 168, 9, 100, seed, g[1]) + woods(186, 7, 90, seed + 2, 26, 30, g[4]) + hill(w, h, 184, 7, 90, seed + 2, g[2]);
    else if (land === 'lake') {
      o += peaks(-22, g[0], P) + hill(w, h, 166, 6, 80, seed, g[1]) + woods(172, 2, 100, seed, 34, 22, g[4]) + `<rect y="172" width="${w}" height="80" fill="${g[5]}"/>`;
      for (let i = 0; i < 16; i++) o += `<rect x="${i < 7 ? sx - 24 + 22 * R(i + 40) : w * R(i + 40)}" y="${177 + 30 * R(i + 41)}" width="${14 + 30 * R(i + 42)}" height="1.8" rx="1" fill="${P}" opacity=".55"/>`;
    } else if (land === 'shore') {
      o += `<rect y="140" width="${w}" height="110" fill="${g[5]}"/>` + `<path d="M330 140Q390 112 450 122T600 104V140Z" fill="${g[1]}"/>`;
      for (let i = 0; i < 14; i++) o += `<rect x="${i < 6 ? sx - 24 + 22 * R(i + 40) : w * R(i + 40)}" y="${146 + 34 * R(i + 41)}" width="${14 + 34 * R(i + 42)}" height="1.8" rx="1" fill="${P}" opacity=".55"/>`;
      o += hill(w, h, 190, 5, 70, seed, P) + hill(w, h, 195, 5, 70, seed, k === 'night' ? '#8a86ac' : '#ecd5ae');
    } else if (land === 'woods') o += hill(w, h, 140, 16, 110, seed, g[0]) + woods(162, 10, 90, seed + 1, 30, 38, g[1]) + hill(w, h, 160, 10, 90, seed + 1, g[1]) + woods(190, 8, 80, seed + 4, 20, 58, g[4]) + hill(w, h, 186, 8, 80, seed + 4, g[2]);
    else if (land === 'clouds') o += cloud(120, 86, 40, .9) + cloud(300, 62, 26, .75) + cloud(545, 112, 36, .85) + hill(w, h, 176, 14, 110, seed, g[0]) + hill(w, h, 196, 9, 90, seed + 2, g[1]);
    else if (land === 'wind' || land === 'meadow') o += hill(w, h, 142, 15, 120, seed, g[0]) + hill(w, h, 164, 12, 95, seed + 1.5, g[1]) + woods(180, 9, 80, seed + 3, 9, 26, g[4]) + hill(w, h, 182, 9, 80, seed + 3, g[2]);
    else throw Error('No landscape called ' + land);
    if (land !== 'shore') {
      o += hill(w, h, front, 7, 120, seed, g[3]);
      if (land === 'peaks' || land === 'woods' || land === 'lake') nearTrees = pine(560, base(560) + 16, 92, g[4]) + pine(516, base(516) + 12, 62, g[4]);
      if (land === 'meadow' || land === 'wind') for (let i = 0; i < 90; i++) { const x = w * (i + R(i)) / 90, z = 8 + 12 * R(i + 300), b = land === 'wind' ? 9 : 3; o += `<path d="M${x} ${h}q1 ${-z * .6} ${b} ${-z}" fill="none" stroke="${g[4]}" stroke-width="2" stroke-linecap="round" opacity=".55"/>`; }
    }
    if (land === 'wind') for (const [x, y] of [[250, 76], [330, 112], [150, 116]]) o += `<path d="M${x} ${y}q34 -11 66 0t36 -11a10 10 0 1 0 -12 -8" fill="none" stroke="${P}" stroke-width="3.5" stroke-linecap="round" opacity=".85"/>`;
    o += nearTrees;
    for (const t of things) {
      const [n, x, s, up] = t.split(':'), z = 196 * s;
      if (!has(n)) throw Error('No drawing called ' + n);
      o += `<svg x="${w * x - z / 2}" y="${h - 14 - z * .95 - (up || 0) * 130}" width="${z}" height="${z}" viewBox="0 0 200 200">${inner(n)}</svg>`;
    }
    if (wet) for (let i = 0; i < 60; i++) { const x = w * R(i + 400), y = 70 + 150 * R(i + 480); o += `<path d="M${x} ${y}l-3 13" stroke="${P}" stroke-width="1.8" stroke-linecap="round" opacity=".55"/>`; }
    if (k === 'snow') for (let i = 0; i < 46; i++) o += circle(w * R(i + 400), 215 * R(i + 480), 1.4 + 1.8 * R(i + 500), '#ffffff', .9);
    return svg(w, h, o);
  };
  window.tile = (n, bg) => { if (!has(n)) throw Error('No drawing called ' + n); return svg(96, 96, `<rect width="96" height="96" fill="${bg}"/><svg x="9" y="9" width="78" height="78" viewBox="0 0 200 200">${inner(n)}</svg>`); };
  window.hills = () => {
    const w = 600, h = 110, g = LAND.day;
    let o = `<rect width="${w}" height="${h}" fill="${P}"/>` + hill(w, h, 52, 9, 100, 1, '#cfc8ee') + hill(w, h, 68, 8, 86, 3, '#a9cfdf');
    for (const [x, z] of [[40, 52], [66, 38], [92, 46], [480, 34], [508, 50], [536, 40], [566, 58]]) o += pine(x, at(x, 86, 5, 92, 0) + 4, z, '#5d9c83');
    return svg(w, h, o + hill(w, h, 86, 5, 92, 0, '#8cc4a2'));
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
  for (const [key, spec] of Object.entries(art.banners)) if (!only || key.startsWith(only)) await save(key, 'banner', spec, Object.keys(art.banners).indexOf(key) + 1);
  const tiles = ['#d5e6dc', '#f3e6c4', '#d3e1ea', '#dfdaea', '#f0dccf'];
  for (const [i, n] of [...new Set(Object.values(art.links))].entries()) await save('thing-' + n, 'tile', n, tiles[i % 5]);
  await save('hills', 'hills');
  await browser.close();
})();
