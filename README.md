# Cheatsheet Workbench

[English](README.en.md) · **中文**

把一门课的讲义、笔记、往年题交给 Claude，做出**刚好塞满 N 页**的考试 cheatsheet（aid sheet），再在浏览器里**逐字**精修：划掉、手打加字、改字色、高亮（可选颜色）、加粗。改完一键导出干净的 HTML / PDF 去打印。

这套流程来自一门时间序列课的期末：一张 Letter 双面、四栏、6pt，从 10 讲讲义和 4 份往年卷开始，最后打印出来正好 2 页。

<p align="center"><img src="docs/img/workbench.png" width="100%" alt="工作台：顶栏是页数、划掉/恢复、字色、高亮色、加粗、撤销、导出等工具；正文里能看到红/蓝/绿/紫/橙字、六种高亮、加粗、删除线和蓝框选区"></p>
<p align="center"><sub>工作台（examples/demo，Letter 三栏一页）：字色、高亮、加粗、划线、选区。</sub></p>
<p align="center"><img src="docs/img/clean-pdf.png" width="72%" alt="导出的干净 PDF：划线内容已删掉，字色、高亮、加粗保留"></p>
<p align="center"><sub>导出的干净 PDF：划掉的内容已删，颜色和高亮保留，正好一页。</sub></p>
<p align="center"><img src="docs/img/clean-pdf-en.png" width="72%" alt="英文高密度示例：Letter 一页四栏，19 个专题、19 道例题，约 3000 词、300 个公式"></p>
<p align="center"><sub>英文高密度示例（examples/demo-en）：一页四栏放下 19 个专题、19 道例题，约 3000 词、300 个公式。</sub></p>

```
资料 ─▶ ① 盘点 ─▶ ② 考点分析 + 版面预算 ─▶ ③ 写初稿 (HTML + $LaTeX$)
                         ▲ 你确认大纲                         │
                                                            ▼
打印 ◀─ ⑦ 导出 PDF ◀─ ⑥ Claude 按标记改源文件 ◀─ ⑤ 你在工作台标记 ◀─ ④ 渲染公式 + 排到 N 页
```

## 怎么交给 Claude

**Claude Code（推荐）**：

1. 把资料放进 `materials/`：讲义 PDF、自己的笔记、往年卷和答案、作业、老师给的复习提纲、考试规则（几张纸、单双面、字号限制）。
2. 在仓库根目录运行 `claude`，说：

   > 按 CLAUDE.md 的流程帮我做 XXX 课的期末 cheatsheet，资料在 materials/，从阶段 1 开始。

3. Claude 每个阶段结束都会停下来，等你确认再继续。阶段 2 的考点大纲是最重要的检查点。

**claude.ai 网页版**：上传资料，然后把 [`prompts/00-kickoff.md`](prompts/00-kickoff.md) 的内容贴进对话。后面每个阶段按 `prompts/` 里的顺序贴。

完整流程见 [`docs/workflow.md`](docs/workflow.md)，每个阶段都写了要做什么、产出什么、怎么检查。

**最重要的一份文档是 [`docs/note-writing-for-claude.md`](docs/note-writing-for-claude.md)**：写给 Claude 的指令，教它怎么写笔记，用户才看得懂（[English](docs/note-writing-for-claude.en.md)）。里面每条规则，都是一整个学期里用户指着 Claude 写的东西说「看不懂」「错了」之后定下的，包括先讲动机、每个符号讲清楚、小数字例子、一个概念集中一处、只说有出处的话，以及 Markdown 公式会静默失效的地方。讲义还没理顺的话，可以先用 [`prompts/extra-study-notes.md`](prompts/extra-study-notes.md) 逐讲做学习笔记。

## 工作台

<kbd>点</kbd> 选中一个最小单位：**一个汉字、一个英文词、一个标点、一整个公式、一张图**。

| 操作 | 效果 |
|---|---|
| 拖动 | 连选 |
| <kbd>Shift</kbd>+点 | 从上次点的位置连到这里 |
| <kbd>Cmd/Ctrl</kbd>+点 | 追加或去掉一个 |
| 双击 / <kbd>Alt</kbd>+点 / 「扩大」 | 短语（到标点为止）→ 整段/格子 → 整行/整题 → 整表 |
| <kbd>Shift</kbd>+<kbd>←</kbd><kbd>→</kbd> | 逐个伸缩选区 |
| <kbd>Delete</kbd> | 划掉（可恢复）；「⋯ → 一键删除划线」才真正删掉、重排 |
| <kbd>Enter</kbd> / 「加字」 | 在选中内容后面（或前面）手打一段字，可选另起一行；紫色显示，点它可以再改或删掉。导出时变成普通文字，页数也会算上 |
| 字色 / 高亮 | 分体按钮：左半边直接用上次的颜色，小箭头打开 6 个预设色 + 自定义；高亮和字色互相独立 |
| <kbd>Cmd/Ctrl</kbd>+<kbd>B</kbd> | 加粗 |
| <kbd>Cmd/Ctrl</kbd>+<kbd>Z</kbd> | 撤销 |

顶栏最左边的页数条实时显示「x.xx / N 页」，放得下是绿色，超出变红，超出的栏也会标红。纯图标按钮鼠标悬停会显示一个词的提示。界面有中文和英文两种，按页面语言自动切换（`--lang` 可以指定）。标记自动保存：

- 作为 Claude artifact 打开时存在 artifact 数据库（Claude 能直接读）；
- 本地打开时存在浏览器 localStorage，点「复制清单」把修改发给 Claude。

源文件改了以后，标记靠上下文重新定位，**不会挪到别处**：找不到原位置的标记会在顶栏显示「⚠ N 处标记对不上」，点开能看到是哪些。

细节见 [`docs/workbench.md`](docs/workbench.md)。

## 命令

```bash
cd tools && npm install && cd ..        # 只需一次（KaTeX）

node tools/render_math.mjs draft.html build/cheatsheet.html      # $..$ → 静态公式
python3 tools/wb.py build build/cheatsheet.html build/workbench.html --pages 2 --cols 4
python3 tools/wb.py measure build/workbench.html --marks marks.json
python3 tools/wb.py export  build/workbench.html build/clean.html --marks marks.json --pdf build/clean.pdf
```

需要：Python 3.9+、Node 18+、Google Chrome（或 Chromium，路径用 `CHROME=` 指定）。`pdfinfo`（poppler）可选，用来数 PDF 页数。

## 目录

```
CLAUDE.md              给 Claude 的总指令（流程 + 硬规则）
docs/note-writing-for-claude.md  给 Claude：怎么写笔记用户才看得懂（一学期纠正出来的，最重要；英文版 .en.md）
docs/workflow.md       七个阶段的完整说明
docs/analysis.md       阶段 2：怎么从笔记和往年题决定放什么
docs/authoring-spec.md 阶段 3：cheatsheet HTML 的写法规范
docs/workbench.md      工作台用法、标记格式、Claude 怎么读标记和改源文件
docs/lessons.md        第一次实战踩过的坑
prompts/               每个阶段可以直接贴给 Claude 的提示词（含可选的「先做学习笔记」）
template/cheatsheet.html  起始模板（Letter / 4 栏 / 6pt）
examples/demo/         完整演示（中文，三栏）：源文件、工作台、标记、导出的 PDF
examples/demo-en/      英文高密度演示（四栏一页，约 3000 词）
tools/                 render_math.mjs、wb.py、mdcheck.py（Markdown 公式格式自检）、workbench/（编辑器本体）
```
