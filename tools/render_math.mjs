#!/usr/bin/env node
// Render $...$ and $$...$$ in a cheatsheet HTML with KaTeX into static markup.
//   node tools/render_math.mjs draft.html cheatsheet.html
// Each formula becomes <span class="math-render" data-latex="...">…KaTeX HTML…</span>,
// which the workbench treats as ONE unit. KaTeX CSS + fonts are inlined, so the
// output is a single self-contained file (prints the same everywhere).
// Skips <script>, <style>, <code>, <pre>, <textarea> and formulas already rendered.
// Write a literal dollar sign as \$ . Inside a formula write < and > as \lt \gt (or &lt; &gt;).
import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
const require = createRequire(import.meta.url);
const katex = require('katex');

const [src, out] = process.argv.slice(2);
if (!src || !out) { console.error('usage: node tools/render_math.mjs in.html out.html'); process.exit(1); }
let html = fs.readFileSync(src, 'utf8');

const unescape = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&');
const attr = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
let n = 0, errors = 0;
function render(tex, display) {
  n++;
  try {
    const body = katex.renderToString(unescape(tex), {displayMode: display, throwOnError: true, strict: 'ignore', output: 'html'});
    return `<span class="math-render${display ? ' display' : ''}" data-latex="${attr(unescape(tex))}">${body}</span>`;
  } catch (e) {
    errors++;
    console.error(`KaTeX error in $${tex}$: ${e.message}`);
    return `<span class="math-render math-error" data-latex="${attr(unescape(tex))}" style="color:#c00">$${tex}$</span>`;
  }
}
function renderText(t) {
  t = t.replace(/\$\$([\s\S]+?)\$\$/g, (_, x) => render(x, true));
  t = t.replace(/(^|[^\\])\$((?:\\\$|[^$])+?)\$/g, (_, pre, x) => pre + render(x, false));
  return t.replace(/\\\$/g, '$');
}

// walk the document: tags pass through; text is rendered unless inside a skipped element or an already rendered formula.
// A formula must sit inside one text run (no tags inside $...$).
const SKIP = /^(script|style|code|pre|textarea)$/i;
const parts = html.split(/(<[^>]+>)/);
let res = '', skipName = null, depth = 0;
for (const p of parts) {
  if (!p.startsWith('<')) { res += skipName ? p : renderText(p); continue; }
  const m = p.match(/^<(\/?)([a-zA-Z0-9-]+)/), close = m && m[1] === '/', name = m && m[2].toLowerCase(), selfClose = /\/>$/.test(p);
  if (skipName) {
    if (name === skipName) { if (close) depth--; else if (!selfClose) depth++; if (!depth) skipName = null; }
    res += p; continue;
  }
  if (name && !close && !selfClose && (SKIP.test(name) || /class="[^"]*\bmath-render\b/.test(p))) { skipName = name; depth = 1; }
  res += p;
}

// inline KaTeX CSS with fonts as data: URLs (woff2 only)
const kd = path.dirname(require.resolve('katex/package.json')) + '/dist/';
let css = fs.readFileSync(kd + 'katex.min.css', 'utf8');
css = css.replace(/src:([^;}]*)/g, (all, list) => {
  const m = list.match(/url\((fonts\/[^)]+\.woff2)\)/);
  if (!m) return all;
  const b64 = fs.readFileSync(kd + m[1]).toString('base64');
  return `src:url(data:font/woff2;base64,${b64}) format("woff2")`;
});
const style = `<style id="katex-css">${css}.math-render{display:inline}.math-render.display{display:block;margin:.2em 0}</style>`;
if (!res.includes('id="katex-css"')) res = res.includes('</head>') ? res.replace('</head>', style + '</head>') : style + res;
fs.writeFileSync(out, res);
console.log(`rendered ${n} formulas${errors ? `, ${errors} errors (shown in red)` : ''} -> ${out}`);
if (errors) process.exitCode = 2;
