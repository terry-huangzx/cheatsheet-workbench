#!/usr/bin/env python3
"""Cheatsheet workbench tool.

  python3 tools/wb.py build   cheatsheet.html workbench.html [options]
  python3 tools/wb.py measure workbench.html [--marks marks.json]
  python3 tools/wb.py export  workbench.html clean.html [--marks marks.json] [--pdf clean.pdf]

build   injects the editor (toolbar, unit splitting, marks, page estimate) into a cheatsheet.
measure prints the page estimate with the marks applied (headless Chrome).
export  applies the marks, writes the clean HTML, prints it to PDF and counts the real pages.
        The PDF page count is the final word; the estimate can be off by ~0.04 page.

marks.json is the saved marks object ({"v":3,"runs":[...]}) – the artifact db document,
or what the page stores in localStorage.
"""
import argparse, html, json, os, re, shutil, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
WBDIR = os.path.join(HERE, 'workbench')
PAPER = {'letter': ('8.5in', '11in'), 'a4': ('210mm', '297mm'), 'legal': ('8.5in', '14in')}


def chrome():
    for c in [os.environ.get('CHROME'), '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
              '/Applications/Chromium.app/Contents/MacOS/Chromium', shutil.which('google-chrome'),
              shutil.which('chromium'), shutil.which('chromium-browser'), shutil.which('chrome')]:
        if c and os.path.exists(c):
            return c
    sys.exit('Chrome/Chromium not found: set CHROME=/path/to/chrome')


def read(p):
    return open(p, encoding='utf-8').read()


def build(a):
    P = read(a.src)
    if not a.keep_src:
        P = re.sub(r'\s*<small class="src">.*?</small>', '', P, flags=re.S)  # source cites are for checking, not for print
    pw, ph = PAPER[a.paper]
    cfg = {'docPath': a.doc, 'storageKey': a.storage_key or 'wb-' + re.sub(r'\W+', '-', a.doc),
           'cols': a.cols, 'pages': a.pages, 'exportName': a.export_name, 'tighten': not a.no_tighten, 'lang': a.lang}
    css = (':root{--wb-pw:%s;--wb-ph:%s;--wb-pm:%s;--wb-cols:%d}\n' % (pw, ph, a.margin, a.cols)) + read(os.path.join(WBDIR, 'editor.css'))
    bar = read(os.path.join(WBDIR, 'toolbar.html'))
    js = read(os.path.join(WBDIR, 'editor.js'))
    if 'id="sheet"' not in P:
        # legacy cheatsheet: layout lives in @media print and on <body>; content starts at the first <h1>
        P = P.replace('@media print{', '@media all{').replace('body{column-count:', '#sheet{column-count:')
        i = P.find('<h1')
        if i < 0:
            sys.exit('no id="sheet" and no <h1>: wrap the cheatsheet content in <div id="sheet">…</div>')
        j = P.rfind('</body>')
        P = P[:i] + '<div id="sheet">' + P[i:j] + '</div>' + P[j:]
    P = re.sub(r'(<div[^>]*\bid="sheet")', '<div id="sheetwrap">' + r'\1', P, count=1)
    j = P.rfind('</body>')
    P = P[:j] + '</div>' + P[j:]  # close sheetwrap
    if a.title:
        P = re.sub(r'<title>.*?</title>', '<title>%s</title>' % html.escape(a.title), P, count=1, flags=re.S)
    style = '<style id="wb-css">' + css + '</style>'
    if '</head>' in P:
        P = P.replace('</head>', style + '</head>', 1)
    elif '</style>' in P:
        P = P.replace('</style>', '</style>' + style, 1)
    else:
        k = re.search(r'<body[^>]*>', P); P = P[:k.start()] + style + P[k.start():]
    k = re.search(r'<body[^>]*>', P)
    P = P[:k.end()] + bar + P[k.end():]
    j = P.rfind('</body>')
    P = P[:j] + '<script>window.WB_CONFIG=%s;</script><script>%s</script>' % (json.dumps(cfg), js) + P[j:]
    if a.seed_marks:
        k = re.search(r'<body[^>]*>', P)
        P = P[:k.end()] + '<script>window.WB_MARKS=%s;</script>' % json.dumps(load_marks(a.seed_marks), ensure_ascii=False).replace('<', '\\u003c') + P[k.end():]
    open(a.out, 'w', encoding='utf-8').write(P)
    print('wrote %s (%d bytes)' % (a.out, len(P)))


def run_page(wb, marks, tail_js, budget=40000):
    """Load the workbench headless with marks preset, run tail_js, return the dumped DOM."""
    P = read(wb)
    pre = '<script>window.WB_MARKS=%s;</script>' % (json.dumps(marks).replace('<', '\\u003c') if marks else 'null')
    if marks:  # right before the editor script, after any --seed-marks; <!DOCTYPE> stays first (no quirks mode)
        k = P.rfind('<script>window.WB_CONFIG=')
        P = P[:k] + pre + P[k:]
    j = P.rfind('</body>')
    P = P[:j] + '<script>setTimeout(()=>{%s},6000)</script>' % tail_js + P[j:]
    with tempfile.NamedTemporaryFile('w', suffix='.html', delete=False, encoding='utf-8', dir=os.path.dirname(os.path.abspath(wb))) as f:
        f.write(P)
        tmp = f.name
    try:
        out = subprocess.run([chrome(), '--headless', '--disable-gpu', '--window-size=1600,1100',
                              '--virtual-time-budget=%d' % budget, '--dump-dom', 'file://' + tmp],
                             capture_output=True, text=True, check=True).stdout
    finally:
        os.unlink(tmp)
    return out


def load_marks(p):
    if not p:
        return None
    m = json.load(open(p, encoding='utf-8'))
    if m.get('v') != 3:
        sys.exit('marks file is not v3 ({"v":3,"runs":[...]})')
    return m


def measure(a):
    d = run_page(a.workbench, load_marks(a.marks),
                 'WB.measurePages();document.body.dataset.wbLost=WB.state().lost.length;document.body.dataset.wbDone=1')
    pages = re.search(r'data-wb-pages="([^"]*)"', d)
    lost = re.search(r'data-wb-lost="([^"]*)"', d)
    print('estimate: %s pages' % (pages.group(1) if pages else '?'), '| marks not found: %s' % (lost.group(1) if lost else '?'))


def pdf_pages(pdf):
    if shutil.which('pdfinfo'):
        m = re.search(r'Pages:\s+(\d+)', subprocess.run(['pdfinfo', pdf], capture_output=True, text=True).stdout)
        if m:
            return int(m.group(1))
    return len(re.findall(rb'/Type\s*/Page[^s]', open(pdf, 'rb').read()))


def export(a):
    d = run_page(a.workbench, load_marks(a.marks),
                 'const t=document.createElement("textarea");t.id="wb-clean-out";t.textContent=WB.cleanHTML();'
                 'document.body.appendChild(t);document.body.dataset.wbLost=WB.state().lost.length')
    m = re.search(r'<textarea id="wb-clean-out">(.*?)</textarea>', d, re.S)
    if not m:
        sys.exit('export failed: the page did not produce clean HTML (open it in a browser and check the console)')
    open(a.out, 'w', encoding='utf-8').write(html.unescape(m.group(1)))
    lost = re.search(r'data-wb-lost="([^"]*)"', d)
    print('wrote %s | marks not found: %s' % (a.out, lost.group(1) if lost else '?'))
    if a.pdf:
        subprocess.run([chrome(), '--headless', '--disable-gpu', '--no-pdf-header-footer', '--virtual-time-budget=20000',
                        '--print-to-pdf=' + os.path.abspath(a.pdf), 'file://' + os.path.abspath(a.out)],
                       capture_output=True, check=True)
        print('wrote %s | PDF pages: %d' % (a.pdf, pdf_pages(a.pdf)))


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sp = ap.add_subparsers(dest='cmd', required=True)
    b = sp.add_parser('build')
    b.add_argument('src'); b.add_argument('out')
    b.add_argument('--title', help='new <title>')
    b.add_argument('--doc', default='picks/final', help='artifact db document for the marks (default picks/final)')
    b.add_argument('--storage-key', help='localStorage key (default derived from --doc)')
    b.add_argument('--cols', type=int, default=4); b.add_argument('--pages', type=int, default=2)
    b.add_argument('--paper', choices=PAPER, default='letter'); b.add_argument('--margin', default='4mm')
    b.add_argument('--export-name', default='cheatsheet-clean.html')
    b.add_argument('--keep-src', action='store_true', help='keep <small class="src"> source cites (default: strip them)')
    b.add_argument('--seed-marks', help='marks.json to ship inside the page; written to the db on first open if the db has none')
    b.add_argument('--lang', default='auto', choices=['auto', 'zh', 'en'], help='workbench interface language (auto = the page\'s <html lang>)')
    b.add_argument('--no-tighten', action='store_true', help='do not shave letter-spacing on short last lines')
    m = sp.add_parser('measure'); m.add_argument('workbench'); m.add_argument('--marks')
    e = sp.add_parser('export'); e.add_argument('workbench'); e.add_argument('out'); e.add_argument('--marks'); e.add_argument('--pdf')
    a = ap.parse_args()
    {'build': build, 'measure': measure, 'export': export}[a.cmd](a)


if __name__ == '__main__':
    main()
