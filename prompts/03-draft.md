# 阶段 3 · 初稿

按确认过的大纲，从 `template/cheatsheet.html` 开始写 `draft/cheatsheet.html`。格式见 `docs/authoring-spec.md`，写法见 `docs/note-writing-for-claude.md` 第 11 节：

- 每条内容后面加 `<small class="src">L? p.?</small>`；
- 每写完一节就对照原文核实公式、符号、条件和数字；
- 往年题写成 `.pyq` 块：「题」压到一两行，「答」写关键步骤和最终数字；
- 宁可稍微超页，后面再删。

写完运行 `node tools/render_math.mjs`，修掉所有标红的公式。然后告诉我：

- 每个专题实际写了多少；
- 估计要删多少。
