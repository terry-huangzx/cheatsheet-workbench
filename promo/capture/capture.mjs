// Drives the real workbench in Chrome and saves the screenshots + cursor positions
// that the Remotion scenes play back. Run: npm run capture  (after build-demo.sh)
//   node capture/capture.mjs [--probe]   --probe: only print the page meter after each step
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const HERE = path.dirname(new URL(import.meta.url).pathname);
const ROOT = path.resolve(HERE, '..');
const REPO = path.resolve(ROOT, '..');
const WB = path.join(HERE, 'workbench.html');
const OUT = path.join(ROOT, 'public', 'shots');
const PROBE = process.argv.includes('--probe');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const VW = 1920, VH = 1080, DPR = 2;

// what the video does, in order
const STRIKES = [
  'Inclusion–exclusion for 3 sets adds back the triple intersection.',
  'Neyman–Pearson: the likelihood-ratio test is most powerful for simple vs simple.',
  'Common roots cancel ⇒ over-parameterised.',
];
// a whole worked problem, selected by double-click + "Grow selection"
const GROW_CUTS = ['P5 | Diagnostic test', 'P8 | Beta–Binomial', 'P7 | Regression t test'];
const HIGHLIGHT = 'Mutually exclusive events with positive probability are never independent.';
const COLOUR = 'Gauss–Markov';
// typed in after the highlighted sentence with "Add text"
const INSERT = '（期中第 3 题考过）';

if (!PROBE) { fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true }); }
const shots = [];
const browser = await chromium.launch({ executablePath: CHROME });
const ctx = await browser.newContext({ viewport: { width: VW, height: VH }, deviceScaleFactor: DPR, permissions: ['clipboard-read', 'clipboard-write'] });
const page = await ctx.newPage();
await page.goto('file://' + WB);
await page.evaluate(() => localStorage.clear());
await page.reload();
await page.waitForTimeout(1500);

let mouse = { x: VW * 0.62, y: VH * 0.55 };
const meter = () => page.$eval('#wb-pages', e => e.textContent.trim());
const settle = () => page.waitForTimeout(450); // the meter re-measures 300 ms after a change

async function shot(name, extra = {}) {
  const m = await meter();
  if (PROBE) { console.log(name.padEnd(16), m); return; }
  const file = `${String(shots.length).padStart(2, '0')}-${name}.png`;
  await page.screenshot({ path: path.join(OUT, file) });
  shots.push({ name, file, cursor: { ...mouse }, meter: m, ...extra });
  console.log(file, m);
}
async function moveTo(x, y, steps = 12) { await page.mouse.move(x, y, { steps }); mouse = { x, y }; }

// unit indices [lo, hi] whose characters spell `text`
async function unitsOf(text) {
  return page.evaluate(t => {
    // compare with all whitespace removed: line breaks between units are not in the text
    const us = [...document.querySelectorAll('.u')];
    const strip = x => x.replace(/\s+/g, '');
    const parts = us.map(u => strip(u.textContent));
    const s = parts.join(''), q = strip(t);
    const i = s.indexOf(q);
    if (i < 0) return null;
    let pos = 0, lo = -1, hi = -1;
    for (let k = 0; k < us.length; k++) {
      const len = parts[k].length;
      if (lo < 0 && len && pos + len > i) lo = k;
      if (lo >= 0 && pos + len >= i + q.length) { hi = k; break; }
      pos += len;
    }
    return [lo, hi];
  }, text);
}
async function centerOf(k) {
  return page.evaluate(k => {
    const b = document.querySelectorAll('.u')[k].getBoundingClientRect();
    return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
  }, k);
}
async function boxOf(sel) {
  return page.$eval(sel, e => { const b = e.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height }; });
}
async function textBox(lo, hi) {
  return page.evaluate(([lo, hi]) => {
    const us = [...document.querySelectorAll('.u')].slice(lo, hi + 1).map(u => u.getBoundingClientRect());
    const x = Math.min(...us.map(b => b.left)), y = Math.min(...us.map(b => b.top));
    return { x, y, w: Math.max(...us.map(b => b.right)) - x, h: Math.max(...us.map(b => b.bottom)) - y };
  }, [lo, hi]);
}

// drag-select a phrase, taking `frames` screenshots while the selection grows
async function dragSelect(text, tag, frames = 6) {
  const r = await unitsOf(text);
  if (!r) throw new Error('not found: ' + text);
  const [lo, hi] = r;
  const box = await textBox(lo, hi);
  const a = await centerOf(lo);
  await moveTo(a.x - 2, a.y, 18);
  if (!PROBE) await shot(tag + '-hover', { focus: box });
  await page.mouse.down();
  for (let f = 1; f <= frames; f++) {
    const k = Math.round(lo + (hi - lo) * f / frames);
    const c = await centerOf(k);
    await moveTo(c.x, c.y, 4);
    if (!PROBE && f < frames) await shot(`${tag}-drag${f}`, { focus: box });
  }
  await page.mouse.up();
  await page.waitForTimeout(120);
  await shot(tag + '-selected', { focus: box });
  return box;
}
async function clickButton(sel, tag, focus, awayAfter = false) {
  const b = await boxOf(sel);
  await moveTo(b.x + b.w / 2, b.y + b.h / 2, 16);
  await page.waitForTimeout(150); // let the tooltip fade in
  if (!PROBE) await shot(tag + '-aim', { focus, button: b });
  await page.mouse.click(mouse.x, mouse.y);
  // the toolbar can shift under the pointer (the meter text changes width): step off it
  if (awayAfter) await moveTo(mouse.x - 40, mouse.y + 150, 6);
  await settle();
  await shot(tag, { focus, button: b, click: true });
}

// 1. overview at a smaller zoom, so the whole page is in frame
for (let i = 0; i < 3; i++) await page.click('#wb-zo');
await page.mouse.move(VW - 40, VH - 40);
await settle();
await shot('overview-zoomed-out', { focus: await boxOf('#sheetwrap') });
for (let i = 0; i < 3; i++) await page.click('#wb-zi');
await page.mouse.move(VW * 0.62, VH * 0.55); mouse = { x: VW * 0.62, y: VH * 0.55 };
await settle();
await shot('start', { focus: await boxOf('#wb-meter') });

// 2. strike three sentences
for (const [i, t] of STRIKES.entries()) {
  const box = await dragSelect(t, `strike${i + 1}`);
  await clickButton('#wb-del', `strike${i + 1}-done`, box);
  await page.keyboard.press('Escape');
}
// 2b. double-click a word, grow the selection to the whole problem card, strike it
for (const [gi, GROW_CUT] of GROW_CUTS.entries()) {
  const T = gi ? `g${gi + 1}-` : '';
  const [lo] = await unitsOf(GROW_CUT);
  const card = await page.evaluate(k => {
    const u = document.querySelectorAll('.u')[k], c = u.closest('.pyq') || u.closest('p, li, div');
    const b = c.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height };
  }, lo);
  const a = await centerOf(lo + 6);
  await moveTo(a.x, a.y, 18);
  if (!PROBE) await shot(T + 'grow-hover', { focus: card });
  await page.mouse.dblclick(a.x, a.y);
  await page.waitForTimeout(150);
  await shot(T + 'grow-1', { focus: card, click: true });
  for (let g = 2; g <= 4; g++) {
    const full = await page.evaluate(k => {
      const u = document.querySelectorAll('.u')[k], c = u.closest('.pyq');
      return c ? [...c.querySelectorAll('.u')].every(e => e.classList.contains('sel')) : true;
    }, lo);
    if (full) break;
    await clickButton('#wb-grow', T + 'grow-' + g, card);
  }
  await clickButton('#wb-del', T + 'grow-strike', card);
  await page.keyboard.press('Escape');
}
// 2c. type a note in after a sentence: click its last unit, "Add text", type, Enter
{
  const [, hi] = await unitsOf(HIGHLIGHT);
  const ibox = await textBox(hi - 8, hi);
  const p = await centerOf(hi);
  await moveTo(p.x, p.y, 18);
  if (!PROBE) await shot('ins-hover', { focus: ibox });
  await page.mouse.click(p.x, p.y);
  await page.waitForTimeout(120);
  await shot('ins-click', { focus: ibox, click: true });
  await clickButton('#wb-ins', 'ins-open', ibox);
  const chunks = INSERT.match(/.{1,2}/gu);
  for (const [k, c] of chunks.entries()) {
    await page.keyboard.insertText(c);
    await page.waitForTimeout(60);
    if (!PROBE) await shot('ins-type' + (k + 1), { focus: ibox });
  }
  await page.keyboard.press('Enter');
  await settle();
  await shot('ins-done', { focus: ibox });
  await page.keyboard.press('Escape');
}
// 3. highlight + colour
const hbox = await dragSelect(HIGHLIGHT, 'hl', 6);
await clickButton('#wb-hl', 'hl-done', hbox);
const cbox = await dragSelect(COLOUR, 'col', 3);
await clickButton('#wb-col', 'col-done', cbox);
await clickButton('#wb-bd', 'bold-done', cbox);
// deselect (Esc) so the selection tint is gone
await page.keyboard.press('Escape');
await settle();
await shot('marked');
// 4. preview the cuts: struck text disappears, the meter re-measures
await clickButton('#wb-hide', 'preview-cuts', await boxOf('#wb-meter'), true);
await page.waitForTimeout(600);
await shot('fits', { focus: await boxOf('#wb-meter') });

// 5. the change list Claude reads (the copy box opens when the clipboard is unavailable)
const cb = await boxOf('#wb-copy');
await moveTo(cb.x + cb.w / 2, cb.y + cb.h / 2, 16);
await page.mouse.click(mouse.x, mouse.y);
await page.waitForTimeout(500);
const list = await page.evaluate(() => navigator.clipboard.readText().catch(() => null));
await shot('copy-list', { list, button: cb });

if (PROBE) console.log(await page.evaluate(() => {
  const S = document.getElementById('sheet'), sr = S.getBoundingClientRect(), k = sr.width / S.clientWidth;
  const cards = [...S.querySelectorAll('.pyq')].map(c => c.querySelector('.pyqtitle').textContent.slice(0, 22) + ' ' + c.querySelectorAll('.u.del').length + '/' + c.querySelectorAll('.u').length + ' h' + Math.round(c.getBoundingClientRect().height / k));
  const spill = [...S.querySelectorAll('.pyq, p, li')].filter(e => { const r = e.getBoundingClientRect(); return r.height && (r.left - sr.left) / k > S.clientWidth * 0.99; }).map(e => e.textContent.slice(0, 30));
  return cards.join('\n') + '\nSPILL: ' + spill.join(' | ') + '\nH=' + S.clientHeight;
}));
const saved = await page.evaluate(() => localStorage.getItem('wb-marks-v3') || Object.keys(localStorage).map(k => localStorage.getItem(k))[0]);
await browser.close();
if (PROBE) process.exit(0);

// 6. clean export through wb.py, then a picture of the printed page
const marks = path.join(HERE, 'marks.json');
fs.writeFileSync(marks, saved);
const clean = path.join(HERE, 'clean.html'), pdf = path.join(HERE, 'clean.pdf');
console.log(execFileSync('python3', [path.join(REPO, 'tools/wb.py'), 'export', WB, clean, '--marks', marks, '--pdf', pdf]).toString().trim());
execFileSync('pdftoppm', ['-png', '-r', '220', '-singlefile', pdf, path.join(OUT, 'clean-page')]);

fs.writeFileSync(path.join(ROOT, 'src', 'shots.json'), JSON.stringify({ viewport: { w: VW, h: VH, dpr: DPR }, shots, list }, null, 1));
console.log('wrote', shots.length, 'shots');
