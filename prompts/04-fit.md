# 阶段 4 · 排到 N 页

```bash
node tools/render_math.mjs draft/cheatsheet.html build/cheatsheet.html
python3 tools/wb.py build build/cheatsheet.html build/workbench.html --pages N --cols 4 --paper letter
python3 tools/wb.py measure build/workbench.html
```

按这个顺序压：

1. 去重；
2. 压缩写法；
3. 调字号和行距（不低于考试规定）；
4. 删内容。按打分从低往高删，删之前把要删的列给我确认。

目标是估算在 N − 0.05 到 N − 0.01 之间。做到之后把工作台交给我（发布成 artifact，或者给我文件路径）。
