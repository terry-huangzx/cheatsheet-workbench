# Demo

通用的统计入门 + 时间序列内容（Letter、三栏、一页、九个专题加 12 道练习），用来演示整条流程和工作台的所有工具（字色、各色高亮、加粗、划线、删除）。

| 文件 | 是什么 |
|---|---|
| `draft.html` | 源文件，公式写成 `$...$` |
| `cheatsheet.html` | `render_math.mjs` 渲染后的版本 |
| `workbench.html` | 工作台，直接用浏览器打开就能试 |
| `marks.json` | 演示用的标记（v3） |
| `clean.html` / `clean.pdf` | 套用标记后导出的干净版 |

重现：

```bash
node tools/render_math.mjs examples/demo/draft.html examples/demo/cheatsheet.html
python3 tools/wb.py build examples/demo/cheatsheet.html examples/demo/workbench.html --doc picks/demo --cols 3 --pages 1
python3 tools/wb.py export examples/demo/workbench.html examples/demo/clean.html --marks examples/demo/marks.json --pdf examples/demo/clean.pdf
```
