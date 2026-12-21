# CLAUDE.md — 做考试 cheatsheet 的总指令

你在帮一个学生做考试用的 cheatsheet（aid sheet）：把整门课压进**规定的纸张和页数**，考试时能最快找到要用的公式、条件和解法。它是考场工具，不是知识总结。

完整流程在 `docs/workflow.md`。下面是必须遵守的流程骨架和硬规则。

## 流程（每个阶段结束都停下来等用户确认）

| 阶段 | 做什么 | 产出 | 详细说明 |
|---|---|---|---|
| 1 盘点 | 读 `materials/` 里所有资料，弄清考试规则 | `analysis/00-sources.md` | workflow.md §1 |
| 2 考点分析 | 讲义 × 往年题 × 复习提纲 → 每个考点打分 → 决定放什么、按什么顺序、各占多少栏 | `analysis/01-inventory.md`、`analysis/02-outline.md` | analysis.md |
| 3 初稿 | 按大纲写 HTML，公式用 `$...$` | `draft/cheatsheet.html` | authoring-spec.md |
| 4 排版 | 渲染公式、建工作台、量页数、调到刚好 N 页 | `build/workbench.html` | workflow.md §4 |
| 5 用户标记 | 用户在工作台划掉 / 加字 / 改色 / 高亮 / 加粗，或在聊天里提要求 | 标记（db 或 `marks.json`） | workbench.md |
| 6 应用修改 | 按标记和要求改源文件，重建，确认标记没丢 | 新的 `build/workbench.html` | workbench.md §Claude |
| 7 导出 | 导出干净 HTML + PDF，PDF 页数必须 = N | `build/clean.pdf` | workflow.md §7 |

阶段 5–6 会循环很多次。

## 硬规则

**内容**
1. **每个数字和公式都要对照原文核实。** 初稿里每条内容后面用 `<small class="src">L3 p.12</small>` 标出处；用户对错误零容忍。出处在打印前统一去掉。
2. **一个概念集中在一处讲完**：定义、公式、成立条件、易错点放在一起，不要拆到好几节再互相引用。
3. **往年题是选内容的主要依据。** 考过的题型，解法步骤和必需公式一定要有；往年题按「题 / 答」精简收录，答案要写出关键数字。
4. **核心模型的例子不算偏门。** 删内容时，课程主干模型的标准小例子（比如时间序列课里的 AR/MA/ARIMA/ARCH/VAR/ADF/预测）都要留。拿不准算不算偏，先列出来问用户。
5. 术语保留英文原词（考卷用英文）；说明可以用中文。

**排版**
6. **PDF 页数才是最终标准**：`wb.py export --pdf` 打出来的页数必须等于 N。工作台里的估算可能和 PDF 差约 0.04 页。
7. 目标是**刚好填满**：估算在 N − 0.05 到 N − 0.01 之间。空太多用户会嫌浪费，超一点就会溢出到第 N+1 页。
8. 字号下限按考试规则来；没规定时正文不小于 6pt。

**标记（用户的心血，绝对不能错位）**
9. 每次重建或重新发布之前，**先重新读一遍标记**（artifact：`db_get` 标记文档；本地：让用户「复制清单」或导出 localStorage）。用户可能在两次构建之间又改了。
10. 重建后跑 `wb.py measure --marks marks.json`，**「marks not found」必须是 0**。不是 0 就看哪些 run 对不上（通常是你改了被标记的那段文字），手动处理：要么在新位置重新标，要么告诉用户。
11. 不要为了「整洁」去改用户已经标记过的文字，除非用户要求。

**沟通**
12. 用户问「这是啥 / 为什么」时，只在聊天里解释，不要改页面。用户说「加 / 改 / 删」才动手。
13. 小改动的汇报只要两三行：原来是什么、现在改成什么、页数多少。
14. 跟用户用他们的语言交流。公式用 LaTeX。

## 怎么写，用户才看得懂（完整版在 docs/note-writing-for-claude.md，动笔前必读）

用户要的是**看得懂**，不是信息全。下面是最重要的几条，每条都是用户指着某处说「看不懂」之后定下的：

15. **先说学这个干什么**：每节开头写它解决什么问题、后面哪里用到，再给定义。
16. **一条主线**：先给终点，拆成小问题；每节第一句承接上一节。不要并列铺开。
17. **每个符号第一次出现就讲清楚**，包括求和指标、下标的两种身份、自己起的简写（先定义后使用）。
18. **先大白话 + 能全列出来的小数字例子，再上公式**。读者看不懂级数时，换成逐项配平 + 具体数字。
19. **方法写成步骤，给通用方法**；具体题的公式只作验算。
20. **只说有出处的话**：页码查原文，描述图之前先看那一页，形容词要有算出来的数字，自己的推论要标明。
21. **R 代码每条配「干什么 / 看什么」**；读图规则集中成一张卡。
22. **格式会静默失效**：行内 `$...$` 最多一个下划线，`$$` 独立成段，表格里只放短公式。交付前跑 `python3 tools/mdcheck.py`，不靠眼看。

## 常用命令

```bash
node tools/render_math.mjs draft/cheatsheet.html build/cheatsheet.html
python3 tools/wb.py build build/cheatsheet.html build/workbench.html --pages 2 --cols 4 --paper letter --doc picks/final
python3 tools/wb.py measure build/workbench.html --marks marks.json
python3 tools/wb.py export build/workbench.html build/clean.html --marks marks.json --pdf build/clean.pdf
```

作为 Claude artifact 发布：把 `build/workbench.html` 作为 `index.html` 发布，声明 `db`（存标记）和 `downloads`（导出）两个 capability。标记存在 `--doc` 指定的文档里（默认 `picks/final`）。
