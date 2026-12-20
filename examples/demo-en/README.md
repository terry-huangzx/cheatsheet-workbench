# Demo (English, dense)

How much fits on one Letter page: 4 columns, 5.6 pt body, 19 topics (probability → regression → time series → ANOVA → classification), 19 worked problems, about 3,000 words and 300 formulas. Generic textbook content, no course material.

| File | What it is |
|---|---|
| `draft.html` | source, formulas written as `$...$` |
| `cheatsheet.html` | after `render_math.mjs` |
| `workbench.html` | the workbench — open it in a browser and try the tools |
| `marks.json` | demo marks (v3): colours, highlights, bold, strike-outs |
| `clean.html` / `clean.pdf` | clean export with the marks applied (1 page) |

Rebuild:

```bash
node tools/render_math.mjs examples/demo-en/draft.html examples/demo-en/cheatsheet.html
python3 tools/wb.py build examples/demo-en/cheatsheet.html examples/demo-en/workbench.html --doc picks/demo-en --cols 4 --pages 1
python3 tools/wb.py export examples/demo-en/workbench.html examples/demo-en/clean.html --marks examples/demo-en/marks.json --pdf examples/demo-en/clean.pdf
```

The workbench switches to an English interface because this page is `lang="en"`; pass `--lang zh` or `--lang en` to `wb.py build` to force one.
