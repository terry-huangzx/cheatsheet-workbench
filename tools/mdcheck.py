#!/usr/bin/env python3
"""Scan a Markdown file for the formatting mistakes that silently break math/bold rendering.

Usage: python3 tools/mdcheck.py notes.md [more.md ...]
Exit code 1 if anything is found. Rules come from docs/note-writing-for-claude.md §12.
"""
import re
import sys

PUNCT = '「」『』（）()[]【】“”"\'《》,，.。;；:：!！?？、$'


def strip_code(text):
    """Blank out fenced blocks and inline code, keeping line numbers."""
    text = re.sub(r'```.*?```', lambda m: re.sub(r'[^\n]', ' ', m.group(0)), text, flags=re.S)
    return re.sub(r'`[^`\n]*`', lambda m: ' ' * len(m.group(0)), text)


def check(path):
    raw = open(path, encoding='utf-8').read()
    text = strip_code(raw)
    lines = text.split('\n')
    out = []

    def add(i, msg, snippet):
        out.append(f'{path}:{i + 1}: {msg}: {snippet.strip()[:80]}')

    # 1. $$ blocks must be their own paragraph
    for i, l in enumerate(lines):
        s = l.strip()
        if '$$' in s and not s.startswith('>'):
            if s != '$$' and not (s.startswith('$$') and s.endswith('$$')):
                add(i, '$$ not on its own line', l)
            elif s.startswith('$$') and i > 0 and lines[i - 1].strip() and '$$' not in lines[i - 1] \
                    and not lines[i - 1].strip().startswith(('|', '>')):
                add(i, 'no blank line before $$', lines[i - 1])

    inline_text = re.sub(r'\$\$.*?\$\$', lambda m: re.sub(r'[^\n]', ' ', m.group(0)), text, flags=re.S)
    inline_lines = inline_text.split('\n')
    for i, l in enumerate(inline_lines):
        for m in re.finditer(r'(?<!\\)\$([^$\n]+?)(?<!\\)\$', l):
            body = m.group(1)
            # 2. at most one underscore per inline formula
            if body.count('_') > 1:
                add(i, 'inline $..$ with >1 underscore (use a $$ block)', m.group(0))
            # 3. long formulas in table cells
            if l.lstrip().startswith('|') and (body.count('_') > 1 or len(body) > 60):
                add(i, 'long formula in a table cell', m.group(0))
            # 6. inline math touching Chinese quotes
            a = l[m.start() - 1] if m.start() else ''
            b = l[m.end()] if m.end() < len(l) else ''
            if a in '“"' or b in '”"':
                add(i, 'inline math touching quotes', l[max(0, m.start() - 2):m.end() + 2])
        # 4/5. bold whose content starts/ends with punctuation and touches a letter/hanzi outside
        for m in re.finditer(r'\*\*(?=\S)(.+?)(?<=\S)\*\*', l):
            inner = m.group(1)
            a = l[m.start() - 1] if m.start() else ' '
            b = l[m.end()] if m.end() < len(l) else ' '
            if (inner[0] in PUNCT and a.strip() and a not in PUNCT) or \
               (inner[-1] in PUNCT and b.strip() and b not in PUNCT):
                add(i, 'bold may not render (punctuation inside, letter outside)', l[max(0, m.start() - 2):m.end() + 2])

    # 9. --- right after a text line turns it into a heading
    for i, l in enumerate(lines):
        if re.fullmatch(r'\s*-{3,}\s*', l) and i > 0 and lines[i - 1].strip() and not lines[i - 1].lstrip().startswith('|'):
            add(i, 'no blank line before --- (previous line becomes a heading)', lines[i - 1])
    return out


def main():
    if len(sys.argv) < 2:
        print(__doc__)
        return 2
    problems = [p for f in sys.argv[1:] for p in check(f)]
    print('\n'.join(problems) if problems else 'mdcheck: no problems found')
    return 1 if problems else 0


if __name__ == '__main__':
    sys.exit(main())
