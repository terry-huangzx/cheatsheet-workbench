# 完整流程：从一堆资料到打印出来的 cheatsheet

七个阶段。每个阶段写了：**目标**、**输入**、**Claude 要做的事**、**产出**、**检查**。每个阶段结束 Claude 都停下来，等用户确认再往下走。

目录约定：

```
materials/   用户给的原始资料（只读）
analysis/    阶段 1–2 的分析结果（markdown）
draft/       阶段 3 的源文件 cheatsheet.html（公式是 $...$）
build/       渲染和构建出来的文件（可以随时重建）
marks.json   用户的标记（从 artifact db 或工作台的「复制清单」来）
```

**笔记还没整理好？** 先让 Claude 逐讲做学习笔记（[`prompts/extra-study-notes.md`](../prompts/extra-study-notes.md)），写法按 [`note-writing-for-claude.md`](note-writing-for-claude.md)。笔记理顺了，阶段 2 的考点清单几乎是现成的；笔记里讲不清的地方，cheatsheet 上也一定写不清。

---

## 阶段 1 · 盘点资料和考试规则

**目标**：弄清楚手上有什么，考试允许带什么。

**输入**：`materials/` 下的所有文件。

**Claude 要做的事**

1. 列出每份资料：文件名、类型（讲义 / 笔记 / 往年卷 / 答案 / 作业 / 复习提纲 / 课程大纲）、覆盖哪几讲、页数。
2. 找考试规则：考试范围（哪几讲）、aid sheet 规格（纸张大小、张数、单面还是双面、手写还是可以打印、有没有最小字号）、题型和时长、是否给公式表或统计表。资料里找不到的，**列成问题问用户**，不要猜。
3. 标出缺口：哪几讲没有讲义、哪份往年卷没有答案、哪些资料是扫描件（读不出字要告诉用户）。

**产出**：`analysis/00-sources.md`

- 资料清单表格；
- 考试规则（每条写出处）；
- 要问用户的问题。

**检查**：用户确认规则无误，尤其是**页数 N、纸张、栏数**。这几个数决定后面所有排版。

---

## 阶段 2 · 考点分析：决定放什么

这是最重要的一步，方法单独写在 [`analysis.md`](analysis.md)。概括如下：

1. **考点清单**：逐讲读讲义，把每个可考的知识点拆成一行：定义、公式、定理和条件、计算步骤、判别规则、R 函数、典型图形。每行写出处（第几讲第几页）。
2. **往年题拆解**：每道往年题标出考了哪些知识点、题型（计算 / 证明 / 解释 / 看图 / 读 R 输出）、做题时必须查的东西是什么。
3. **打分**：每个考点按「考过几次 × 复习提纲是否强调 × 是否难记 × 是否计算必需」打分，分成「必放 / 尽量放 / 不放」三档。
4. **版面预算**：总共有 N 页 × 栏数这么多栏，按分数把栏分给各个专题。往年题的精简解答单独留一块。
5. **大纲**：专题顺序、每节放什么、各占几栏。

**产出**：`analysis/01-inventory.md`（考点清单 + 往年题拆解 + 打分），`analysis/02-outline.md`（大纲 + 版面预算）。

**检查**：用户逐条看大纲。这时候改方向最便宜，写成 HTML 之后再改就贵了。

---

## 阶段 3 · 写初稿

**目标**：按大纲写出完整内容，宁可稍微超页，后面再删。

**Claude 要做的事**

1. 从 `template/cheatsheet.html` 开始，按 [`authoring-spec.md`](authoring-spec.md) 的格式、[`note-writing-for-claude.md`](note-writing-for-claude.md) 的写法写 `draft/cheatsheet.html`。
2. 每条内容后面用 `<small class="src">L3 p.12</small>` 标出处。构建工作台时默认去掉（`--keep-src` 可以保留）。
3. 写完一节就对照原文核实一遍公式、符号、成立条件和数字。
4. 往年题按「题 / 答」写成 `.pyq` 块，答案写出关键步骤和最终数字。
5. 要看图识别的（ACF/PACF 图、残差图之类），用小的内联 SVG 画典型图形。

**产出**：`draft/cheatsheet.html`。

**检查**：

- `node tools/render_math.mjs` 没有报 KaTeX 错误（出错的公式会标红）；
- 抽查 10 条出处，确认和原文一致。

---

## 阶段 4 · 渲染 + 排到 N 页

```bash
node tools/render_math.mjs draft/cheatsheet.html build/cheatsheet.html
python3 tools/wb.py build build/cheatsheet.html build/workbench.html --pages N --cols 4 --paper letter
python3 tools/wb.py measure build/workbench.html
```

**调页数的顺序**（先动不伤内容的）：

1. 去重：同一个公式出现两次的，只留一处；
2. 压缩写法：长句改成「条件 ⇒ 结论」，表格改成一行一个；
3. 调字号和行距（template 顶部的 CSS），但不低于考试规定；
4. 最后才删内容，按阶段 2 的打分从低往高删，删之前列给用户确认。

**目标**：估算在 N − 0.05 到 N − 0.01 之间。

**产出**：`build/workbench.html`。可以本地打开，也可以发布成 Claude artifact（见 workbench.md）。

---

## 阶段 5 · 用户在工作台标记

用户在浏览器里打开工作台：

- 划掉不要的（可以先划线，「⋯ → 一键删除划线」后才真正重排）；
- 缺什么就选中旁边的字，按 Enter 手打加上（「加字」）；
- 给重点改字色、加高亮（可选颜色）、加粗；
- 看顶栏页数，删到放得下为止。

想加内容、改写某句话，就直接在聊天里告诉 Claude。

## 阶段 6 · Claude 应用修改

见 [`workbench.md`](workbench.md) 的「Claude 怎么处理标记」。要点：

1. **先重新读标记**（用户可能刚改过）。
2. 改源文件 `draft/cheatsheet.html`，重新渲染和构建。
3. `wb.py measure --marks marks.json`：
   - 「marks not found」必须是 0；
   - 页数在目标区间里。
4. 发布或交给用户，汇报两三行：改了什么、现在几页。

## 阶段 7 · 导出和打印

```bash
python3 tools/wb.py export build/workbench.html build/clean.html --marks marks.json --pdf build/clean.pdf
```

- **PDF 页数必须等于 N**。多一页就回到阶段 6 再删一点。工作台估算和 PDF 可能差 0.04 页左右。
- 用户也可以在工作台点「导出」得到干净的 HTML，用 Chrome 打印。

**打印设置**：

- 实际大小 / 100%（不要「适合页面」）；
- 关掉页眉页脚；
- 双面打印选「长边翻转」。

打印后检查最小的字能不能看清，有没有被裁边。
