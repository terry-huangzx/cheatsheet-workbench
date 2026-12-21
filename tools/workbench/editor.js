// Cheatsheet workbench editor. Injected by tools/wb.py build.
// Units: one CJK character, one word (letters/digits, incl. 0.5 / it's), one punctuation mark, one whole formula / figure.
(() => {
const CFG = Object.assign({
  docPath: 'picks/final',        // artifact db document that stores the marks
  storageKey: 'wb-marks-v3',     // localStorage fallback
  cols: 4, pages: 2,             // layout target
  exportName: 'cheatsheet-clean.html',
  lang: 'auto',                  // interface language: 'zh', 'en', or 'auto' (the page's <html lang>, else guess from the text)
}, window.WB_CONFIG || {});

const $ = id => document.getElementById(id);
const SHEET = $('sheet');

// ---------- 0. interface language ----------
const LANG = (() => {
  const l = CFG.lang && CFG.lang !== 'auto' ? CFG.lang : document.documentElement.getAttribute('lang') || '';
  if (l) return /^zh/i.test(l) ? 'zh' : 'en';
  const s = SHEET.textContent.replace(/\s/g, '');
  return (s.match(/\p{Script=Han}/gu) || []).length > s.length * .05 ? 'zh' : 'en';
})();
const tr = (zh, en) => LANG === 'en' ? en : zh;
if (!/Mac|iPhone|iPad/.test(navigator.platform)) document.querySelectorAll('.wb-bar [data-tip]').forEach(e => { e.dataset.tip = e.dataset.tip.replace('⌘', 'Ctrl+'); if (e.dataset.enTip) e.dataset.enTip = e.dataset.enTip.replace('⌘', 'Ctrl+'); });
const saveMsg = t => { const e = $('wb-save'); e.textContent = e.title = t; };
const label = (b, t) => { const s = b.querySelector('.t'); (s || b).textContent = t; };  // keep the icon, change the words
if (LANG === 'en') document.querySelectorAll('[data-en],[data-en-title],[data-en-aria],[data-en-html],[data-en-tip]').forEach(e => {
  if (e.dataset.enTip) e.dataset.tip = e.dataset.enTip;
  if (e.dataset.en) e.textContent = e.dataset.en;
  if (e.dataset.enHtml) e.innerHTML = e.dataset.enHtml;
  if (e.dataset.enTitle) e.title = e.dataset.enTitle;
  if (e.dataset.enAria) e.setAttribute('aria-label', e.dataset.enAria);
});
const ATOM = '.math-render, mjx-container, .katex, svg, img, .wb-atom';
const SKIP = '.u, .wb-bar, .wb-help, #wb-copybox, .wb-insbox, .wb-ins, script, style, title, svg, .katex, mjx-container, .math-render, textarea';
const CJK = '\\p{Script=Han}\\p{Script=Hiragana}\\p{Script=Katakana}\\p{Script=Hangul}';
const W = `(?:(?![${CJK}])[\\p{L}\\p{N}\\p{M}_])`;
const TOK = new RegExp(`[${CJK}]|${W}+(?:[.'’]${W}+)*|\\S`, 'gu');
const BREAK = /^[。；;，,：:、！？!?.]$/;

// ---------- 1. split into units ----------
SHEET.querySelectorAll(ATOM).forEach(el => { if (!el.parentElement.closest(ATOM)) el.classList.add('u', 'ua'); });
const tw = document.createTreeWalker(SHEET, NodeFilter.SHOW_TEXT, {acceptNode: n => {
  if (!n.textContent.trim()) return NodeFilter.FILTER_REJECT;
  const p = n.parentElement;
  return !p || p.closest(SKIP) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT; }});
const texts = []; while (tw.nextNode()) texts.push(tw.currentNode);
texts.forEach(n => {
  const s = n.textContent, frag = document.createDocumentFragment();
  let last = 0, prev = null;
  for (const m of s.matchAll(TOK)) {
    const gap = s.slice(last, m.index);
    if (gap) { if (prev) prev.textContent += gap; else frag.appendChild(document.createTextNode(gap)); }
    const sp = document.createElement('span'); sp.className = 'u ut'; sp.textContent = m[0]; frag.appendChild(sp); prev = sp;
    last = m.index + m[0].length;
  }
  const tail = s.slice(last); if (tail) { if (prev) prev.textContent += tail; else frag.appendChild(document.createTextNode(tail)); }
  n.replaceWith(frag);
});
const units = [...SHEET.querySelectorAll('.u')];
units.forEach((el, i) => { el.dataset.u = i; });
const N = units.length;

// ---------- 2. section + text of each unit ----------
const SEC = new Array(N); { let sec = '';
  SHEET.querySelectorAll('h1, h2, h3, .u').forEach(el => { if (el.matches('h1, h2, h3')) sec = el.textContent.replace(/\s+/g, ' ').trim().slice(0, 24); else SEC[+el.dataset.u] = sec; }); }
function txt(el){
  if (el.classList.contains('ut')) return el.textContent;
  const tex = el.dataset.latex || el.getAttribute('data-latex') || el.getAttribute('title') || el.querySelector('[data-latex]')?.getAttribute('data-latex') || el.querySelector('annotation')?.textContent;
  if (tex) return '$' + tex + '$';
  return el.matches('svg, img') || el.querySelector('svg, img') && !el.textContent.trim() ? '[图]' : '$' + el.textContent.replace(/\s+/g, '') + '$';
}
const RAW = units.map(txt), T = RAW.map(t => t.replace(/\s+/g, ''));

// ---------- 3. stable ids: hash(section + 16 chars before + text) . hash(section + text + 16 chars after) ----------
function hsh(t){ let h = 5381; for (let i = 0; i < t.length; i++) h = ((h << 5) + h + t.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }
const A = new Array(N), B = new Array(N), SID = new Array(N), ID2I = new Map(), A2I = new Map(), B2I = new Map();
{ let before = ''; for (let i = 0; i < N; i++) { A[i] = hsh(SEC[i] + '\u0001' + before.slice(-16) + '\u0001' + T[i]); before = (before + T[i]).slice(-64); }
  let after = ''; for (let i = N - 1; i >= 0; i--) { B[i] = hsh(SEC[i] + '\u0001' + T[i] + '\u0001' + after.slice(0, 16)); after = (T[i] + after).slice(0, 64); }
  const seen = {};
  for (let i = 0; i < N; i++) {
    const base = A[i] + '.' + B[i], n = seen[base] = (seen[base] || 0) + 1, id = n > 1 ? base + '_' + n : base;
    SID[i] = id; ID2I.set(id, i);
    (A2I.get(A[i]) || A2I.set(A[i], []).get(A[i])).push(i);
    (B2I.get(B[i]) || B2I.set(B[i], []).get(B[i])).push(i);
  } }
function resolve(id){
  if (ID2I.has(id)) return ID2I.get(id);
  const [a, b] = id.split('_')[0].split('.'), ca = A2I.get(a) || [], cb = B2I.get(b) || [];
  if (ca.length === 1) return ca[0];
  if (cb.length === 1) return cb[0];
  return -1;
}
const textHash = (i, j) => (i < 0 || j >= N || i > j) ? '' : hsh(T.slice(i, j + 1).join(''));

// ---------- 4. state ----------
// gone/del/bd: Set of unit indexes; col/hl: Map index -> color; ins: Map '12a' (after unit 12) / '12b' (before) -> {t, nl}
let gone = new Set(), del = new Set(), bd = new Set(), col = new Map(), hl = new Map(), ins = new Map(), lost = [];
let sel = new Set(), anchor = null, cursor = null;
const hist = [];
function snapshot(){ hist.push(JSON.stringify([[...gone], [...del], [...bd], [...col], [...hl], [...ins]])); if (hist.length > 300) hist.shift(); }
function restore(s){ const [g, d, b, c, h, a] = JSON.parse(s); gone = new Set(g); del = new Set(d); bd = new Set(b); col = new Map(c); hl = new Map(h); ins = new Map(a || []); }

// saved format v3: runs of consecutive units with the same mark
const KINDS = [['gone', () => gone], ['del', () => del], ['bd', () => bd], ['col', () => col], ['hl', () => hl]];
function runs(){
  const out = [];
  for (const [k, get] of KINDS) {
    const S = get(), isMap = S instanceof Map, idx = [...S.keys()].sort((x, y) => x - y);
    let s = null;
    const flush = e => { const r = {k, a: SID[s], b: SID[e], n: e - s + 1, h: textHash(s, e), s: SEC[s], t: RAW.slice(s, e + 1).join('').replace(/\s+/g, ' ').trim().slice(0, 400)};
      if (isMap) r.v = S.get(s); out.push(r); };
    for (let j = 0; j < idx.length; j++) {
      const i = idx[j];
      if (s === null) { s = i; continue; }
      const p = idx[j - 1];
      if (i !== p + 1 || (isMap && S.get(i) !== S.get(p))) { flush(p); s = i; }
    }
    if (s !== null) flush(idx[idx.length - 1]);
  }
  // typed-in text: one run per insertion, anchored on the unit it sits next to; v = the text, t = the words around the spot
  for (const [key, o] of [...ins].sort((x, y) => parseInt(x[0]) - parseInt(y[0]))) {
    const i = parseInt(key), before = key.endsWith('b');
    const r = {k: 'ins', a: SID[i], b: SID[i], n: 1, h: textHash(i, i), s: SEC[i], p: before ? 'before' : 'after', v: o.t, t: insCtx(i, before, 24)};
    if (o.nl) r.nl = 1; out.push(r);
  }
  return out;
}
function toSaved(){ return {v: 3, runs: runs(), lost, units: N, updatedAt: new Date().toISOString()}; }
function locate(r){
  const ia = resolve(r.a), ib = resolve(r.b);
  if (ia >= 0 && ib >= 0 && ib - ia + 1 === r.n && textHash(ia, ib) === r.h) return ia;
  if (ia >= 0 && textHash(ia, ia + r.n - 1) === r.h) return ia;
  if (ib >= 0 && textHash(ib - r.n + 1, ib) === r.h) return ib - r.n + 1;
  return -1;
}
function loadSaved(o){
  if (!o || o.v !== 3) return false;
  gone = new Set(); del = new Set(); bd = new Set(); col = new Map(); hl = new Map(); ins = new Map(); lost = [];
  for (const r of [...(o.runs || []), ...(o.lost || [])]) {
    const s = locate(r);
    if (s < 0) { lost.push(r); continue; }
    if (r.k === 'ins') { if (r.v) ins.set(s + (r.p === 'before' ? 'b' : 'a'), {t: r.v, nl: !!r.nl}); continue; }
    for (let i = s; i < s + r.n; i++) {
      if (r.k === 'gone') gone.add(i); else if (r.k === 'del') del.add(i); else if (r.k === 'bd') bd.add(i);
      else if (r.k === 'col') col.set(i, r.v); else if (r.k === 'hl') hl.set(i, r.v);
    }
  }
  return true;
}

// ---------- 5. paint ----------
const BLOCKS = [...SHEET.querySelectorAll('p, li, tr, h1, h2, h3, h4, .eq, .pyq, pre, dd, dt')].map(el => [el, [...el.querySelectorAll('.u')].map(u => +u.dataset.u)]).filter(([, ks]) => ks.length);
const WORDY = new RegExp(`^(?![${CJK}])[\\p{L}\\p{N}$(]`, 'u'), ENDY = new RegExp(`(?![${CJK}])[\\p{L}\\p{N}$),.;:!?]$`, 'u');
const boxOf = i => i >= 0 && i < N ? units[i].closest(BLOCK_SEL) : null;
// the words next to an insertion point, from the same paragraph / cell only
function insCtx(i, before, len){
  const box = boxOf(i); let a = i, b = i;
  if (before) while (b + 1 < N && boxOf(b + 1) === box && b - i < 11) b++; else while (a > 0 && boxOf(a - 1) === box && i - a < 11) a--;
  let t = '';  // keep the spaces that sit between units (e.g. after a <b>…</b>)
  for (let k = a; k <= b; k++) {
    t += RAW[k];
    if (k < b && !/\s$/.test(RAW[k])) { const r = document.createRange(); r.setStartAfter(units[k]); r.setEndBefore(units[k + 1]); if (/\s/.test(r.toString())) t += ' '; }
  }
  t = t.replace(/\s+/g, ' ').trim();
  if (t.length <= len) return t;
  t = before ? t.slice(0, len) : t.slice(-len);
  if (/\s/.test(t)) t = before ? t.replace(/\s+\S*$/, '') : t.replace(/^\S*\s+/, '');  // don't cut a word in half
  return before ? t + '…' : '…' + t;
}
function paintIns(){
  SHEET.querySelectorAll('.wb-ins').forEach(e => e.remove());
  for (const [key, o] of ins) {
    const i = parseInt(key), before = key.endsWith('b'), u = units[i]; if (!u) continue;
    const sp = document.createElement('span'); sp.className = 'wb-ins' + (o.nl ? ' blk' : ''); sp.dataset.key = key;
    let t = o.t;
    if (!o.nl) {  // put a space between Latin words, never between CJK characters
      const nb = before ? i - 1 : i + 1, same = boxOf(nb) && boxOf(nb) === boxOf(i);
      const left = before ? (same ? units[nb].textContent : '') : u.textContent, right = before ? u.textContent : (same ? units[nb].textContent : '');
      if (left && !/\s$/.test(left) && ENDY.test(left) && WORDY.test(t)) t = ' ' + t;
      if (right && !/^\s/.test(right) && ENDY.test(t) && WORDY.test(right) && !/\s$/.test(t)) t = t + ' ';
    }
    sp.textContent = t;
    before ? u.before(sp) : u.after(sp);
  }
}
function paint(){
  paintIns();
  for (let i = 0; i < N; i++) {
    const el = units[i], cl = el.classList;
    cl.toggle('del', del.has(i)); cl.toggle('gone', gone.has(i)); cl.toggle('bd', bd.has(i)); cl.toggle('sel', sel.has(i));
    el.style.color = col.get(i) || ''; el.style.backgroundColor = hl.get(i) || '';
  }
  BLOCKS.forEach(([el, ks]) => el.classList.toggle('wb-empty', ks.every(k => gone.has(k)) && !el.querySelector('.wb-ins')));
  selUI();
  $('wb-ndel').textContent = del.size + tr(' 划线 / ', ' struck / ') + gone.size + tr(' 已删 / ', ' deleted / ') + ins.size + tr(' 处加字', ' added');
  $('wb-ncol').textContent = new Set([...col.keys(), ...hl.keys(), ...bd]).size;
  $('wb-lost').hidden = !lost.length; $('wb-nlost').textContent = lost.length;
  schedPages();
}
function setSel(ns){
  for (const k of sel) if (!ns.has(k)) units[k].classList.remove('sel');
  for (const k of ns) if (!sel.has(k)) units[k].classList.add('sel');
  sel = ns; selUI();
}
function selUI(){ $('wb-nsel').textContent = sel.size; document.querySelectorAll('.wb-bar [data-needsel]').forEach(b => b.disabled = !sel.size); }
const range = (a, b) => { const r = new Set(); for (let i = Math.min(a, b); i <= Math.max(a, b); i++) r.add(i); return r; };

// ---------- 6. grow / shrink ----------
const BLOCK_SEL = 'p, li, td, th, .eq, pre, code, h1, h2, h3, h4, .pyqtitle, dd, dt';
const LEVELS = [BLOCK_SEL, 'tr, .pyq, div.eq', 'table, .pyqgroup, ul, ol'];
let growStack = [];
const sig = () => [...sel].sort((x, y) => x - y).join(',');
function clauseOf(lo, hi){
  const box = units[lo].closest(BLOCK_SEL), inBox = i => i >= 0 && i < N && units[i].closest(BLOCK_SEL) === box;
  let a = lo, b = hi;
  while (inBox(a - 1) && !BREAK.test(T[a - 1])) a--;
  while (inBox(b + 1) && !BREAK.test(T[b])) b++;
  return range(a, b);
}
function grow(){
  if (!sel.size) return;
  const ks = [...sel], lo = Math.min(...ks), hi = Math.max(...ks);
  const cands = [clauseOf(lo, hi)];
  for (const lv of LEVELS) { const box = units[lo].closest(lv); if (box) cands.push(new Set([...box.querySelectorAll('.u')].map(e => +e.dataset.u).concat(box.classList.contains('u') ? [+box.dataset.u] : []))); }
  for (const c of cands) if ([...c].some(k => !sel.has(k))) { const prev = new Set(sel); setSel(new Set([...sel, ...c])); growStack.push({prev, after: sig()}); return; }
}
function shrink(){ while (growStack.length) { const t = growStack.pop(); if (t.after === sig()) { setSel(t.prev); return; } } }

// ---------- 7. mouse / keyboard ----------
let drag = null, moved = false;
SHEET.addEventListener('mousedown', e => {
  const u = e.target.closest('.u'); if (!u || e.button !== 0) return;
  if (e.shiftKey || e.metaKey || e.ctrlKey || e.altKey) return;
  drag = {start: +u.dataset.u}; moved = false; document.body.classList.add('dragging');
});
SHEET.addEventListener('mouseover', e => {
  if (!drag) return; const u = e.target.closest('.u'); if (!u) return;
  const i = +u.dataset.u; if (i === drag.start && !moved) return;
  moved = true; anchor = drag.start; cursor = i; setSel(range(drag.start, i));
});
window.addEventListener('mouseup', () => { if (drag) { document.body.classList.remove('dragging'); setTimeout(() => { drag = null; }, 0); } });
SHEET.addEventListener('click', e => {
  const w = e.target.closest('.wb-ins'); if (w) { e.preventDefault(); openIns(w.dataset.key, w); return; }
  const u = e.target.closest('.u'); if (!u) return;
  e.preventDefault();
  if (moved) { moved = false; return; }
  if (e.detail > 1) return; // 2nd click of a double-click: leave the selection for dblclick to grow
  const i = +u.dataset.u;
  if (e.altKey) { if (!sel.has(i)) setSel(new Set([i])); grow(); anchor = cursor = i; return; }
  if (e.shiftKey && anchor !== null) setSel(new Set([...sel, ...range(anchor, i)]));
  else if (e.metaKey || e.ctrlKey) { const s = new Set(sel); s.has(i) ? s.delete(i) : s.add(i); setSel(s); anchor = i; }
  else { setSel(sel.size === 1 && sel.has(i) ? new Set() : new Set([i])); anchor = i; growStack = []; }
  cursor = i;
});
SHEET.addEventListener('dblclick', e => { if (e.target.closest('.u')) { window.getSelection().removeAllRanges(); grow(); } });

function act(fn){ if (!sel.size) return; snapshot(); fn([...sel]); paint(); queue(); }
$('wb-del').onclick = () => act(ks => ks.forEach(k => del.add(k)));
$('wb-undel').onclick = () => act(ks => ks.forEach(k => del.delete(k)));
$('wb-purge').onclick = () => { if (!del.size) return; snapshot(); del.forEach(k => gone.add(k)); del.clear(); paint(); queue(); };
$('wb-grow').onclick = grow;
$('wb-shrink').onclick = shrink;
$('wb-clear').onclick = () => setSel(new Set());
const setMap = (M, c) => act(ks => ks.forEach(k => c ? M.set(k, c) : M.delete(k)));
let curC = '#c81e1e', curH = '#fff3a3';
function curUI(){
  $('wb-colbar').style.background = curC; $('wb-hlbar').style.background = curH;
  document.querySelectorAll('.wb-bar .sw').forEach(b => b.classList.toggle('cur', b.dataset.c === curC));
  document.querySelectorAll('.wb-bar .hs').forEach(b => b.classList.toggle('cur', b.dataset.h === curH));
}
const pickC = v => { if (v) curC = v; curUI(); setMap(col, v); closePops(); };
const pickH = v => { if (v) curH = v; curUI(); setMap(hl, v); closePops(); };
document.querySelectorAll('.wb-bar .sw').forEach(b => b.onclick = () => pickC(b.dataset.c));
document.querySelectorAll('.wb-bar .hs').forEach(b => b.onclick = () => pickH(b.dataset.h));
$('wb-pick').onchange = e => pickC(e.target.value);
$('wb-hpick').onchange = e => pickH(e.target.value);
$('wb-col').onclick = () => setMap(col, curC);
$('wb-hl').onclick = () => setMap(hl, curH);
curUI();
// popovers (colour palettes, help, overflow menu)
function closePops(except){ document.querySelectorAll('.wb-bar .pop').forEach(p => { if (p !== except) p.hidden = true; }); }
document.querySelectorAll('.wb-bar [data-pop]').forEach(b => b.onclick = e => { e.stopPropagation(); const p = $(b.dataset.pop); closePops(p); p.hidden = !p.hidden; });
document.addEventListener('mousedown', e => { if (!e.target.closest('.wb-bar .pop-host')) closePops(); });
document.querySelectorAll('.wb-bar .menu .mi').forEach(b => b.addEventListener('click', () => { if (b.id !== 'wb-reset') closePops(); }));
$('wb-bd').onclick = () => act(ks => { const on = ks.some(k => !bd.has(k)); ks.forEach(k => on ? bd.add(k) : bd.delete(k)); });
$('wb-plain').onclick = () => act(ks => ks.forEach(k => { col.delete(k); hl.delete(k); bd.delete(k); }));
function undo(){ const s = hist.pop(); if (!s) return; restore(s); paint(); queue(); }
$('wb-undo').onclick = undo;
$('wb-hide').onclick = function(){ this.setAttribute('aria-pressed', document.body.classList.toggle('hide')); schedPages(); };
$('wb-new').onclick = function(){ this.setAttribute('aria-pressed', document.body.classList.toggle('shownew')); };
let armed = false;
$('wb-reset').onclick = function(){
  if (!armed) { armed = true; label(this, tr('再点一次确认', 'Click again to confirm')); setTimeout(() => { armed = false; label(this, tr('全部恢复', 'Reset all')); }, 3000); return; }
  armed = false; label(this, tr('全部恢复', 'Reset all')); closePops(); snapshot(); gone = new Set(); del = new Set(); bd = new Set(); col = new Map(); hl = new Map(); ins = new Map(); paint(); queue();
};
document.addEventListener('keydown', e => {
  if (e.target.matches('input, textarea')) return;
  const mod = e.metaKey || e.ctrlKey;
  if (mod && e.key.toLowerCase() === 'z') { e.preventDefault(); undo(); }
  else if (mod && e.key.toLowerCase() === 'b') { e.preventDefault(); $('wb-bd').click(); }
  else if (e.key === 'Enter' && sel.size && !e.target.closest('button')) { e.preventDefault(); $('wb-ins').click(); }
  else if (e.key === 'Delete' || e.key === 'Backspace') { if (sel.size) { e.preventDefault(); $('wb-del').click(); } }
  else if (e.key === 'Escape') { if ([...document.querySelectorAll('.wb-bar .pop')].some(p => !p.hidden)) closePops(); else setSel(new Set()); }
  else if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && cursor !== null) {
    e.preventDefault();
    let c = cursor; do { c += e.key === 'ArrowLeft' ? -1 : 1; } while (c >= 0 && c < N && gone.has(c));
    if (c < 0 || c >= N) return; cursor = c;
    if (e.shiftKey) setSel(range(anchor ?? c, c)); else { anchor = c; setSel(new Set([c])); }
    units[c].scrollIntoView({block: 'nearest', inline: 'nearest'});
  }
});

// ---------- 7b. add typed text ----------
// One insertion per side of a unit. Opening on a spot that already has text edits it; an empty box removes it.
const IB = $('wb-insbox'), ITX = $('wb-ins-text');
ITX.placeholder = tr('打字……  Enter 确定 · Shift+Enter 换行 · 公式可写 $...$', 'Type…  Enter to add · Shift+Enter new line · formulas as $...$');
let insAt = null;  // {lo, hi, key0}: the selection's ends, and the key being edited (null when new)
const insKey = side => (side === 'b' ? insAt.lo : insAt.hi) + side;
function insSide(side){
  insAt.side = side;
  IB.querySelectorAll('.seg button').forEach(b => b.classList.toggle('on', b.dataset.p === side));
  const i = side === 'b' ? insAt.lo : insAt.hi, ctx = insCtx(i, side === 'b', 14);
  $('wb-ins-title').textContent = side === 'b' ? tr('加在「' + ctx + '」前面', 'Before “' + ctx + '”') : tr('加在「' + ctx + '」后面', 'After “' + ctx + '”');
}
function placeBox(el){
  const r = el.getBoundingClientRect(), w = IB.offsetWidth, h = IB.offsetHeight;
  let top = r.bottom + 8; if (top + h > innerHeight - 8) top = Math.max(8, r.top - h - 8);
  IB.style.top = top + 'px'; IB.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left)) + 'px';
}
function openIns(key, el){
  closeIns(true);
  if (key) { const i = parseInt(key); insAt = {lo: i, hi: i, key0: key}; }
  else { if (!sel.size) return; const ks = [...sel]; insAt = {lo: Math.min(...ks), hi: Math.max(...ks), key0: null}; }
  const side = key ? key.slice(-1) : 'a', o = ins.get(key || insKey(side));
  if (!key && o) insAt.key0 = insKey(side);  // the spot already has text: edit it
  insSide(side);
  ITX.value = o ? o.t : ''; $('wb-ins-nl').checked = !!(o && o.nl);
  $('wb-ins-del').hidden = !insAt.key0; label($('wb-ins-ok'), insAt.key0 ? tr('改好了', 'Save') : tr('加上', 'Add'));
  IB.hidden = false;
  const anchor = el || SHEET.querySelector(`.wb-ins[data-key="${insAt.key0}"]`) || units[insAt.hi];
  if (anchor.classList.contains('wb-ins')) anchor.classList.add('editing');
  placeBox(anchor); ITX.focus(); ITX.select();
}
function closeIns(quiet){ if (IB.hidden && quiet) return; IB.hidden = true; insAt = null; if (document.activeElement === ITX) ITX.blur(); SHEET.querySelectorAll('.wb-ins.editing').forEach(e => e.classList.remove('editing')); }
function commitIns(remove){
  if (!insAt) return;
  const t = ITX.value.replace(/\s+$/, '').replace(/^\n+/, ''), key = insKey(insAt.side), nl = $('wb-ins-nl').checked;
  const old = insAt.key0 && ins.get(insAt.key0);
  if (!remove && !t.trim() && !old) { closeIns(); return; }
  snapshot();
  if (insAt.key0) ins.delete(insAt.key0);
  if (!remove && t.trim()) ins.set(key, {t, nl});
  closeIns(); paint(); queue();
}
$('wb-ins').onclick = () => openIns(null);
$('wb-ins-ok').onclick = () => commitIns(false);
$('wb-ins-del').onclick = () => commitIns(true);
$('wb-ins-cancel').onclick = () => closeIns();
IB.querySelectorAll('.seg button').forEach(b => b.onclick = () => { insSide(b.dataset.p); ITX.focus(); });
ITX.addEventListener('keydown', e => {
  if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); commitIns(false); }
  else if (e.key === 'Escape') { e.preventDefault(); closeIns(); }
});
document.addEventListener('mousedown', e => { if (!IB.hidden && !e.target.closest('.wb-insbox, .wb-ins, #wb-ins')) closeIns(); });

// ---------- 8. save ----------
let ref = null, timer = null, busy = false, again = false;
function local(){ try { localStorage.setItem(CFG.storageKey, JSON.stringify(toSaved())); } catch (e) {} }
async function write(){
  if (!ref) return; if (busy) { again = true; return; }
  busy = true; saveMsg(tr('保存中…', 'Saving…'));
  try { await ref.set(toSaved()); saveMsg(tr('已保存 · Claude 可读取', 'Saved · Claude can read it')); }
  catch (e) { saveMsg(tr('云端保存失败，只存在本机', 'Cloud save failed; kept in this browser')); }
  busy = false; if (again) { again = false; write(); }
}
function queue(){ local(); clearTimeout(timer); timer = setTimeout(write, 700); }

const KNAME = LANG === 'en' ? {gone: 'deleted', del: 'struck', bd: 'bold', col: 'colour', hl: 'highlight', ins: 'added'} : {gone: '删', del: '划线', bd: '加粗', col: '字色', hl: '高亮', ins: '加字'};
function listText(rs){ return rs.map(r => r.k === 'ins'
  ? KNAME.ins + ' [' + r.s + '] ' + (r.p === 'before' ? tr('在「' + r.t + '」前面', 'before “' + r.t + '”') : tr('在「' + r.t + '」后面', 'after “' + r.t + '”')) + (r.nl ? tr('（另起一行）', ' (own line)') : '') + tr('：', ': ') + r.v
  : KNAME[r.k] + (r.v ? r.v : '') + ' [' + r.s + '] ' + r.t).join('\n'); }
function showBox(t){ const ta = $('wb-copybox'); ta.hidden = false; ta.value = t; ta.focus(); ta.select(); }
$('wb-copy').onclick = function(){
  const rs = runs(), t = tr('工作台修改（' + rs.length + ' 处）:\n', 'Workbench changes (' + rs.length + '):\n') + listText(rs) + (lost.length ? tr('\n\n对不上的标记（' + lost.length + ' 处）:\n', '\n\nMarks not found (' + lost.length + '):\n') + listText(lost) : ''), btn = this;
  navigator.clipboard.writeText(t).then(() => { label(btn, tr('已复制', 'Copied')); setTimeout(() => label(btn, tr('复制清单', 'Copy list')), 1500); }, () => showBox(t));
};
$('wb-lost').onclick = () => showBox(tr('源文件改过后找不到原位置的标记（不会被乱套到别处）：\n', 'Marks whose text changed in the source (they are never moved elsewhere):\n') + listText(lost));

// ---------- 9. clean export ----------
function cleanHTML(){
  const d = document.documentElement.cloneNode(true);
  d.querySelectorAll('.wb-bar, .wb-help, #wb-copybox, script, style#wb-css, .pgmark, .pglab, .pgover').forEach(e => e.remove());
  d.querySelectorAll('.u.del, .u.gone, .wb-empty, .wb-insbox').forEach(e => e.remove());
  d.querySelectorAll('.wb-ins').forEach(e => {  // typed text becomes ordinary text; its own line stays a block
    if (e.classList.contains('blk')) { const b = document.createElement('span'); b.style.display = 'block'; b.textContent = e.textContent; e.replaceWith(b); }
    else e.replaceWith(document.createTextNode(e.textContent));
  });
  d.querySelectorAll('.u').forEach(e => {
    if (e.classList.contains('bd')) e.style.fontWeight = '700';
    const plain = e.classList.contains('ut') && !e.getAttribute('style');
    e.classList.remove('u', 'ut', 'ua', 'sel', 'bd'); if (!e.getAttribute('class')) e.removeAttribute('class'); e.removeAttribute('data-u');
    if (plain) e.replaceWith(document.createTextNode(e.textContent));
  });
  d.querySelectorAll('[style=""]').forEach(e => e.removeAttribute('style'));
  const w = d.querySelector('#sheetwrap'); if (w) w.removeAttribute('style');
  const b = d.querySelector('body'); b.className = ''; b.removeAttribute('style');
  d.normalize();
  return '<!DOCTYPE html>\n' + d.outerHTML;
}
$('wb-export').onclick = async function(){
  const btn = this, h = cleanHTML();
  try { const dl = await window.claude?.use?.('downloads'); if (dl) { await dl.save({filename: CFG.exportName, data: new Blob([h], {type: 'text/html'})}); label(btn, tr('已导出', 'Exported')); setTimeout(() => label(btn, tr('导出干净版', 'Export')), 1500); return; } } catch (e) {}
  try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([h], {type: 'text/html'})); a.download = CFG.exportName; a.click(); }
  catch (e) { label(btn, tr('导出被拦截：让 Claude 生成', 'Download blocked: ask Claude to export')); }
};

// ---------- 10. page estimate ----------
let pgT = null, zoom = 1.25;
function schedPages(){ clearTimeout(pgT); pgT = setTimeout(measurePages, 300); }
function setZoom(z){ zoom = Math.max(.6, Math.min(3, z)); $('sheetwrap').style.zoom = zoom; $('wb-zl').textContent = Math.round(zoom * 100) + '%'; schedPages(); }
$('wb-zo').onclick = () => setZoom(zoom - .15); $('wb-zi').onclick = () => setZoom(zoom + .15);
// optional: shave letter-spacing on paragraphs whose last line holds only a few characters
function tighten(sh, k){
  const els = [...sh.querySelectorAll('p, li, td')];
  els.forEach(e => { if (e.dataset.ls) { e.style.letterSpacing = ''; delete e.dataset.ls; } });
  const lastFr = e => { const f = e.getClientRects(); return f[f.length - 1]; };
  const cand = [];
  els.forEach(e => {
    if (!e.offsetHeight) return;
    const rg = document.createRange(); rg.selectNodeContents(e);
    const rs = [...rg.getClientRects()].filter(r => r.width > 0 && r.height > 0);
    if (rs.length < 2) return;
    const last = rs[rs.length - 1], fr = lastFr(e), cs = getComputedStyle(e), fs = parseFloat(cs.fontSize);
    if ((last.top - fr.top) / k < fs * .6) return;
    const w = (last.right - fr.left) / k - parseFloat(cs.paddingLeft);
    if (w <= 0 || w > fs * 4.6) return;
    const br = e.querySelectorAll('br'), tr = document.createRange(); tr.selectNodeContents(e); if (br.length) tr.setStartAfter(br[br.length - 1]);
    const n = tr.toString().replace(/\s/g, '').length; if (n < 20) return;
    cand.push([e, fr.height, e.getClientRects().length, Math.min(fs * .12, 1.7 * (w + fs * .6) / n)]);
  });
  cand.forEach(([e, , , ls]) => { e.style.letterSpacing = (-ls).toFixed(2) + 'px'; e.dataset.ls = '1'; });
  const shrunk = (e, h0, n0) => { const f = e.getClientRects(); return f.length < n0 || f[f.length - 1].height < h0 - .5; };
  const fail = cand.filter(([e, h0, n0]) => !shrunk(e, h0, n0));
  fail.forEach(([e]) => { e.style.letterSpacing = (-parseFloat(getComputedStyle(e).fontSize) * .14).toFixed(2) + 'px'; });
  let ok = cand.length - fail.length; fail.forEach(([e, h0, n0]) => { if (shrunk(e, h0, n0)) ok++; else { e.style.letterSpacing = ''; delete e.dataset.ls; } });
  window.WB_tight = ok + '/' + cand.length;
}
function measurePages(){ try {
  const sh = SHEET, wr = $('sheetwrap'); wr.querySelectorAll('.pgmark,.pglab,.pgover').forEach(e => e.remove());
  const cs = getComputedStyle(sh), n = CFG.cols, gap = parseFloat(cs.columnGap) || 0, Wd = sh.clientWidth, H = sh.clientHeight;
  const per = (Wd - gap * (n - 1)) / n + gap;
  const sr = sh.getBoundingClientRect(), k = sr.width / Wd;
  if (CFG.tighten !== false) tighten(sh, k);
  let right = 0;
  const els = sh.querySelectorAll('h1,h2,h3,h4,p,li,tr,pre,.eq,.pyq,svg,img');
  els.forEach(e => { const r = e.getBoundingClientRect(); if (r.height) right = Math.max(right, (r.right - sr.left) / k); });
  const cols = Math.max(1, Math.ceil((right - 1) / per)), lastL = (cols - 1) * per;
  let bot = 0;
  els.forEach(e => { const r = e.getBoundingClientRect(); if (r.height && (r.left - sr.left) / k >= lastL - 2) bot = Math.max(bot, (r.bottom - sr.top) / k); });
  const pages = (cols - 1 + Math.min(1, bot / H)) / n, np = Math.ceil(cols / n), off = sh.offsetLeft;
  for (let p = 0; p < Math.max(np, CFG.pages); p++) {
    const x = off + p * n * per - (p ? gap / 2 : 0);
    if (p) { const m = document.createElement('div'); m.className = 'pgmark'; m.style.left = x + 'px'; wr.appendChild(m); }
    const l = document.createElement('div'); l.className = 'pglab'; l.style.left = (x + 4) + 'px';
    l.textContent = p >= CFG.pages ? tr('第 ' + (p + 1) + ' 页 · 超出，要删', 'Page ' + (p + 1) + ' · over, cut something') : tr('第 ' + (p + 1) + ' 页', 'Page ' + (p + 1)) + (CFG.pages === 2 ? (p ? tr(' · 背面', ' · back') : tr(' · 正面', ' · front')) : '');
    if (p >= CFG.pages) { l.style.background = '#dc2626'; const o = document.createElement('div'); o.className = 'pgover'; o.style.left = x + 'px'; o.style.width = (n * per) + 'px'; wr.appendChild(o); }
    wr.appendChild(l);
  }
  const el = $('wb-pages'), ok = pages <= CFG.pages;
  const over = ((pages - CFG.pages) * n).toFixed(1);
  el.textContent = LANG === 'en'
    ? pages.toFixed(2) + ' / ' + CFG.pages + ' page' + (CFG.pages > 1 ? 's' : '') + (ok ? '' : ' · ' + over + ' col over')
    : pages.toFixed(2) + ' / ' + CFG.pages + ' 页' + (ok ? '' : ' · 超 ' + over + ' 栏');
  $('wb-meter').classList.toggle('over', !ok); $('wb-fill').style.width = Math.min(100, pages / CFG.pages * 100) + '%';
  $('wb-meter').title = ok ? tr('放得下 · 按纸张和栏数实时估算，PDF 可能差约 0.04 页', 'Fits · live estimate; the PDF can differ by about 0.04 page') : tr('超出 ' + over + ' 栏，要删内容', over + ' columns over the target: cut something');
  document.body.dataset.wbPages = pages.toFixed(4);
} catch (e) { $('wb-pages').textContent = tr('页数估算出错：', 'Page estimate failed: ') + e.message; } }

// keep the fixed toolbar from covering the sheet
(() => { const b = document.querySelector('.wb-bar'), f = () => { document.body.style.setProperty('padding-top', (b.offsetHeight + 8) + 'px', 'important'); }; f(); addEventListener('resize', f); new ResizeObserver(f).observe(b); })();

// ---------- 11. boot ----------
window.WB = {units, SID, T, RAW, SEC, toSaved, loadSaved, runs, cleanHTML, measurePages, paint,
  state: () => ({gone, del, bd, col, hl, ins, lost}), set: o => { if (o.gone) gone = o.gone; if (o.del) del = o.del; if (o.bd) bd = o.bd; if (o.col) col = o.col; if (o.hl) hl = o.hl; if (o.ins) ins = o.ins; paint(); }};
try { if (window.WB_MARKS) loadSaved(window.WB_MARKS); else loadSaved(JSON.parse(localStorage.getItem(CFG.storageKey) || 'null')); } catch (e) {}
paint(); setZoom(zoom);
(async () => {
  let db = null; try { db = window.claude && window.claude.use ? await window.claude.use('db') : null; } catch (e) {}
  if (!db) { saveMsg(tr('只存在本机：改完点「复制清单」发给 Claude', 'Saved in this browser only: use "Copy list" and send it to Claude')); return; }
  ref = db.doc(CFG.docPath);
  try {
    const s = await ref.get();
    if (s.exists && loadSaved(s.data())) { paint(); local(); saveMsg(tr('已载入上次的修改', 'Loaded your last changes')); }
    else if (window.WB_MARKS && loadSaved(window.WB_MARKS)) { paint(); queue(); saveMsg(tr('已写入初始标记', 'Initial marks saved')); }  // seed: page shipped with marks, db empty or old format
    else saveMsg(tr('自动保存已开', 'Autosave on'));
  }
  catch (e) { saveMsg(tr('读取失败，先存在本机', 'Could not load; saving in this browser')); }
})();
})();
