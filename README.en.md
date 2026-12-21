# Cheatsheet Workbench

**English** · [中文](README.md)

Hand a course's lecture slides, notes and past exams to Claude and get an exam cheatsheet (aid sheet) that **fills exactly N pages**. Then fine-tune it **word by word** in your browser: strike things out, change text colour, highlight (any colour), bold. When you're done, export a clean HTML / PDF and print it.

The workflow comes from a time-series course final: one Letter sheet, double-sided, four columns, 6pt. It started from 10 lectures and 4 past exams and printed at exactly 2 pages.

<p align="center"><img src="docs/img/workbench.png" width="100%" alt="The workbench: the toolbar has the page meter, strike/restore, text colour, highlight colour, bold, undo and export; the page shows red/blue/green/purple/orange text, six highlight colours, bold, strikethrough and a blue-boxed selection"></p>
<p align="center"><sub>The workbench (examples/demo, Letter, 3 columns, 1 page): text colour, highlight, bold, strikethrough, selection.</sub></p>
<p align="center"><img src="docs/img/clean-pdf.png" width="72%" alt="The exported clean PDF: struck text removed, colours, highlights and bold kept"></p>
<p align="center"><sub>The exported clean PDF: struck text is gone, colours and highlights stay, exactly one page.</sub></p>
<p align="center"><img src="docs/img/clean-pdf-en.png" width="72%" alt="Dense English example: one Letter page, 4 columns, 19 topics and 19 worked problems, about 3000 words and 300 formulas"></p>
<p align="center"><sub>Dense English example (examples/demo-en): 19 topics and 19 worked problems on one 4-column page — about 3000 words and 300 formulas.</sub></p>

```
materials ─▶ ① inventory ─▶ ② topic analysis + page budget ─▶ ③ first draft (HTML + $LaTeX$)
                              ▲ you approve the outline                │
                                                                       ▼
print ◀─ ⑦ export PDF ◀─ ⑥ Claude edits the source ◀─ ⑤ you mark it up ◀─ ④ render math + fit to N pages
```

## How to hand it to Claude

**Claude Code (recommended)**

1. Put your materials in `materials/`: lecture PDFs, your own notes, past exams and solutions, assignments, the instructor's review outline, and the exam rules (how many sheets, one- or two-sided, font-size limits).
2. Run `claude` in the repo root and say:

   > Follow CLAUDE.md to make a final-exam cheatsheet for course XXX. The materials are in materials/. Start from stage 1.

3. Claude stops at the end of every stage and waits for you before going on. The topic outline from stage 2 is the most important checkpoint.

**claude.ai on the web**: upload your materials, then paste the contents of [`prompts/00-kickoff.md`](prompts/00-kickoff.md) into the chat. For each later stage, paste the next prompt in `prompts/` in order.

The full workflow is in [`docs/workflow.md`](docs/workflow.md): for every stage, what to do, what it produces and how to check it.

**The most important doc is [`docs/note-writing-for-claude.en.md`](docs/note-writing-for-claude.en.md)** ([中文](docs/note-writing-for-claude.md)): instructions to Claude on how to write notes its user can actually follow. Every rule in it was set during a real semester, after the student pointed at something Claude wrote and said "I don't get this" or "this is wrong". Among them: motivation first, explain every symbol, tiny numeric examples, one concept in one place, only claims with a source, and the places where Markdown math silently breaks. If your lecture notes are still a mess, start with [`prompts/extra-study-notes.md`](prompts/extra-study-notes.md) to turn each lecture into study notes.

> Most docs and prompts are written in Chinese (the note-writing guide also has an English version). Claude reads them fine either way and will talk to you in whatever language you write in.

## The workbench

<kbd>Click</kbd> selects the smallest unit: **one Chinese character, one English word, one punctuation mark, one whole formula, one figure**.

| Action | Effect |
|---|---|
| Drag | Select a range |
| <kbd>Shift</kbd>+click | Extend from the last click to here |
| <kbd>Cmd/Ctrl</kbd>+click | Add or remove one unit |
| Double-click / <kbd>Alt</kbd>+click / "Grow" | Clause (up to punctuation) → paragraph/cell → row/problem → whole table |
| <kbd>Shift</kbd>+<kbd>←</kbd><kbd>→</kbd> | Grow or shrink the selection one unit at a time |
| <kbd>Delete</kbd> | Strike out (reversible); "⋯ → Delete all struck text" actually deletes and reflows |
| <kbd>Enter</kbd> / "Add text" | Type new text after (or before) the selection, optionally on its own line; it shows in violet and you can click it to edit or remove it. The export turns it into ordinary text, and the page meter counts it |
| Text colour / Highlight | Split buttons: the left half reuses the last colour, the small arrow opens 6 presets plus a custom picker; colour and highlight are independent |
| <kbd>Cmd/Ctrl</kbd>+<kbd>B</kbd> | Bold |
| <kbd>Cmd/Ctrl</kbd>+<kbd>Z</kbd> | Undo |

The page meter at the far left of the toolbar shows "x.xx / N pages" live: green when it fits, red when it overflows, and overflowing columns are marked red too. Icon buttons show a one-word tooltip on hover. The interface comes in Chinese and English and follows the page language (override with `--lang`). Marks save automatically:

- opened as a Claude artifact, they go into the artifact database (Claude can read them directly);
- opened locally, they go into the browser's localStorage; click "Copy list" to send your changes to Claude.

When the source file changes, marks are re-anchored by their surrounding text and **never drift to the wrong place**. A mark whose original spot can't be found shows up in the toolbar as "⚠ N not found"; click it to see which ones.

Details are in [`docs/workbench.md`](docs/workbench.md).

## Commands

```bash
cd tools && npm install && cd ..        # once (KaTeX)

node tools/render_math.mjs draft.html build/cheatsheet.html      # $..$ → static math
python3 tools/wb.py build build/cheatsheet.html build/workbench.html --pages 2 --cols 4
python3 tools/wb.py measure build/workbench.html --marks marks.json
python3 tools/wb.py export  build/workbench.html build/clean.html --marks marks.json --pdf build/clean.pdf
```

Requires Python 3.9+, Node 18+ and Google Chrome (or Chromium; set its path with `CHROME=`). `pdfinfo` (poppler) is optional and used to count PDF pages.

## Layout

```
CLAUDE.md              Master instructions for Claude (workflow + hard rules)
docs/note-writing-for-claude.en.md  For Claude: how to write notes the user can follow (a semester of corrections; the most important doc; Chinese: .md)
docs/workflow.md       The seven stages in full
docs/analysis.md       Stage 2: deciding what goes in, from notes and past exams
docs/authoring-spec.md Stage 3: how to write the cheatsheet HTML
docs/workbench.md      Workbench usage, mark format, how Claude reads marks and edits the source
docs/lessons.md        Pitfalls from the first real run
prompts/               Ready-to-paste prompts for each stage (plus an optional "make study notes first")
template/cheatsheet.html  Starter template (Letter / 4 columns / 6pt)
examples/demo/         Full demo (Chinese, 3 columns): source, workbench, marks, exported PDF
examples/demo-en/      Dense English demo (4 columns, one page, ~3000 words)
tools/                 render_math.mjs, wb.py, mdcheck.py (Markdown math format check), workbench/ (the editor itself)
```
