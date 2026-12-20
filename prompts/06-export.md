# 阶段 7 · 导出打印

用最新的标记导出：

```bash
python3 tools/wb.py export build/workbench.html build/clean.html --marks marks.json --pdf build/clean.pdf
```

- PDF 页数必须正好 N；多一页就告诉我还差多少，建议删哪些。
- 把 PDF 发给我，提醒我打印设置：实际大小 100%、关页眉页脚、双面长边翻转。
